const express = require('express');
const axios = require('axios')
const { body, validationResult } = require('express-validator')
const createError = require('http-errors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const cors = require('cors');

const { Readable , Transform , pipeline } = require('stream');
const  util  = require('util')
const pipelineAsync = util.promisify(pipeline);

const app = express();

app.use(helmet())
const rateLimter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 5,
    message: { error: 'Too many requests, please try again later.' },
    legacyHeaders: false,
    standardHeaders: true
});
const corsOptions = cors({
    origin: "*",
    method: ['GET', 'POST', 'DELETE', 'PUT'],
    allowedHeaders: []
})

app.use(rateLimter);
app.use(corsOptions)
app.use(express.json());



const users = [
    { "email": "user1@gmail.com", "name": "jack", "id": 1 },
    { "email": "user2@gmail.com", "name": "nick", "id": 2 }
]

app.get('/users', (req, res, next) => {
    res.status(200).send(users);
})
app.get('/users/:id', (req, res, next) => {
    const id = parseInt(req.params.id);
    const userExists = users.find(user => user.id === id);

    if (!userExists) {
        return next(createError(404, 'user not found'))
    }
    
    res.status(200).send(userExists);
})



app.post('/users',
    body('name').exists().isString().isLength({ min: 2 }).
    withMessage('Name in valid'),
    body('email').exists().isEmail().withMessage('Email in valid'),
    (req, res, next) => {

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return next(createError(400, 'Invalid input'))
        }

   

        const { name, email } = req.body;

        const maliciousPattern = /<\s*script.*?>.*?<\s*\/\s*script\s*>/gi;
        if (maliciousPattern.test(name) || maliciousPattern.test(email)) {
          return next(createError(422, 'xss'))
        }
        

        const userExists = users.find(user => user.email === email);

        if (userExists) {
            return next(createError(409, 'User Already exists'))
        }

        const newUser = {
            id: users.length + 1,
            name: name,
            email: email
        }

        users.push(newUser);
        res.status(201).send(newUser);



    }
)


app.get('/stream', async(req, res, next)=>{

    const data = ['Line 1', 'Line 2', 'Line 3', 'Line 4', 'Line 5'];
    const stream = Readable.from(data.map(content => content + '\n'));
    await pipelineAsync(stream , upperTransform(), res)
})


// Transform stream to convert chunks to uppercase
const upperTransform = () =>
  new Transform({
    transform(chunk, encoding, callback) {
      callback(null, chunk.toString().toUpperCase())
    }
  })




app.get('/proxy' , async(req, res, next)=>{
    let url = req.query.url;
    
    try{
         url = new URL(url);
        if(url.protocol === 'https:'){
            return next(createError(400, 'Invalid url - https'))
        }
    }
    catch(error){
        return next(createError(400, 'Invalid url'))
    }

    try{

        const response = await axios.get(url.toString())

        res.status(response.status);
        Object.entries(response.headers).forEach(([key, value]) => res.setHeader(key, value) )
        const mergeData  = {

            "status" : response.status,
            "headers" : [...response.headers],
            "body": response.data

        }
        res.status(response.status).send(mergeData);


    }
    catch(error){
        if(error.response){
            return next(createError(error.response.status, 'Upstream error'))
        }else if(error.code === 'ECONNABORTED'){
            return next(createError(504, 'upstream time out'))
        }else{
            return next(createError(502, 'bad gateway'))
        }

    }

})

app.use((req, res, next) => {
    next(createError(404, 'Not found'))
})

app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message || 'Internal server error';
    const logMessage = `${new Date().toISOString() + status + message + `${req.method}`}`
    if (err.stack) {
        console.error(logMessage + err.stack)
    }
    else {
        console.error(logMessage)
    }
    res.status(status).send( { error :message});
})


app.listen(3000, () => {
    console.log('Server started successfully')
})
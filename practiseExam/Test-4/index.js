const express = require('express');
const axios  = require('axios');
const createError = require('http-errors');
const { Readable , Transform , pipeline } = require('stream');
const util = require('util');
const pipelineAsync = util.promisify(pipeline);
const { body , validationResult } = require('express-validator');
const { realpathSync } = require('fs');
const rateLimit = require('express-rate-limit');
const he = require('he');
const session = require('express-session');

   

const rateLimiter = rateLimit({
    windowMs : 1*60*1000,
    max:3,
    message : 'Not allowed'
})
app.use(rateLimiter)

const app = express();
app.use(express.json())
app.use(express.urlencoded({ extended : true}))



app.get('/proxy/', async(req, res, next)=>{

    const { url } = req.query;

    if(!url){
      return next(createError(400 , 'Bad request'))
    }

    let targetUrl;

    try{

    targetUrl = new URL(url);
    console.log(targetUrl)
    if(targetUrl.protocol === 'https:')
    return next(createError(400 , 'Bad request'))
    }
    catch(error){
        return next(createError(400 , 'Bad request'))
    }

    try{
        const response  = await axios.get(targetUrl , {
            timeout : 2500
        })

        const responseTosend= {
            status : response.status,
            body : response.data,
            headers : response.headers
        }

        console.log(responseTosend)
        res.json(responseTosend)
    }
    catch(error){

        if(error.response && error.response.status){
            return next(createError(error.response.status , 'Upstream error'))
        }
        else if(error.code === 'ECONNABORTED'){
            return next(createError(504 , 'Bad request'))
        }
        return next(createError(502 , 'Bad gateway'))
    }
})


app.get('/stream' , async(req, res, next)=>{
    const data=  ["hello", "node", "exam"];
  
    const stream = Readable.from(data.map(content => content + '\n'));
    const uppercase = () => new Transform({
        transform(chunck, encoding, callback){
            callback(null,chunck.toString().toUpperCase())
        }
    })
    

    try{
        await pipelineAsync( stream, uppercase(), res)
    }
    catch(error){
        return next(createError(422 , 'error processing'))
    }
})



const users =[];
app.post('/user' ,
body('name').exists().isLength({min:2}).withMessage('Name invalid'),
body('email').exists().isEmail().withMessage('Email invalid')
,((req, res, next)=>{

    let auth = req.headers['authorization'];
 
    if(!auth || auth !== "Bearer exam202r5"){
        return next(createError(401, 'Unauthorized'));
    }

    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        return next(createError(422, errors.array()));
      }
    const name = req.body.name;
    const email = req.body.email;

    const newUser ={
        id : users.length + 1,
        email,
        name
    }
users.push(newUser);
res.status(201).send(newUser);

}))

app.get('/users', ((req, res, next) =>{
    let auth = req.headers['authorization'];
 
    if(!auth || auth !== "Bearer exam202r5"){
        return next(createError(401, 'Unauthorized'));
    }

    res.status(200).send(users);
}))


app.get('/comments', ((req, res, next)=>{


const data = req.body.comment;

if(!data){
    return next(createError(400 , 'Bad request')) 
}
const newData= data.replace(/<script\b[^>]*>[\s\S]*<\/script>/gi, '').replace(/<[^>]*>/g,'').trim();

res.status(200).send(newData);

}));

app.use((err, req, res, next) =>{

    const status = err.status || 500;
    const message = err.message || 
    'Internal server error';
    const logMessage = `[${new Date().toISOString()}] ${req.method} ${req.url} ${status} - ${err.stack ? err.stack : ''}`;
    console.error(logMessage);
    res.status(status).send({error : message})
});

app.post('/stream-new' , async (req, res, next) =>{

    const arrayElements = req.body.data;

    if(!arrayElements){
        return (next(createError(400, 'Bad request')))
    }

    const stream = Readable.from(arrayElements.map(data => data + '/\n'));



    const convert = () => new Transform({
        transform( chunck, encoding, callback){
            callback(null, chunck.toString().toUpperCase());
        }
    })
    
    try{
        res.setHeader('Content-Type', 'text/plain');
        await pipelineAsync(stream, convert() , res);

    }
    catch(error){
        return (next(createError(422, 'Error processinf')))
    }



})


router.get('/error-stream', async (req, res, next) => {
    // ✅ create readable numbers 1-10
    const numbers = Array.from({ length: 10 }, (_, i) => i + 1);
    const readable = Readable.from(numbers.map(n => n + '\n'));
  
    // ✅ transform that throws at 5
    const errorInjector = () =>
      new Transform({
        transform(chunk, encoding, callback) {
          const num = parseInt(chunk.toString().trim(), 10);
          if (num === 5) {
            return callback(createError(500, 'Stream failed at number 5'));
          }
          callback(null, chunk);
        },
      });
  
    try {
      res.setHeader('Content-Type', 'text/plain');
      await pipelineAsync(readable, errorInjector(), res);
    } catch (err) {
      // Pass error to global handler
      return next(err);
    }
  });


s

// In-memory store
const feedbacks = [];

// -----------------------------
// Task 10 – Sanitization + Logging
// -----------------------------
app.post('/feedback', (req, res, next) => {
  const { feedback } = req.body;

  if (!feedback || typeof feedback !== 'string') {
    return next(createError(400, 'Invalid feedback'));
  }

  // 1. Keep original
  const original = feedback;

  // 2. Sanitization: strip <script> and <iframe> blocks
  const sanitized = feedback
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '');

  // 3. Safe logging (escape newlines, avoid raw HTML console injection)
  console.log('--- Feedback Received ---');
  console.log('Original:', JSON.stringify(original));
  console.log('Sanitized:', JSON.stringify(sanitized));
  console.log('-------------------------');

  // 4. Store sanitized
  feedbacks.push(sanitized);

  // 5. Return sanitized feedback
  res.status(201).json({ feedback: sanitized });
});

// -----------------------------
// Fallback 404 + Error handler
// -----------------------------
app.use((req, res, next) => next(createError(404, 'Not Found')));

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: err.message });
});

// -----------------------------
// Start server
// -----------------------------
app.listen(3000, () => console.log('Server running on port 3000'));



app.listen(3000,()=>{

    console.log('started successfully')
}

)
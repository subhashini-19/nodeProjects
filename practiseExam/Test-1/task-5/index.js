const express = require('express');
const app = express();
const createError = require('http-errors');
const { body, validationResult } = require('express-validator');
const axios = require('../task-2/node_modules/axios');


const users = [
    { "id": 1, "name": "user1", "email": "1@gmail.com" },
    { "id": 2, "name": "user2", "email": "1@gmail.com" },
    { "id": 3, "name": "user3", "email": "1@gmail.com" }
    ,
    { "id": 4, "name": "user4", "email": "2@gmail.com" }
]

app.use(express.json());

app.get('/users', ((req, res, next) => {

    return res.status(200).send(users);
}));

app.put('/users/:id',
    body('name').exists().isLength({ min: 2 }).withMessage('Name invalid'),
    body('email').exists().isEmail().withMessage('Email invalid'),
    (req, res, next) => {

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return next(createError(422, 'Invalid data'));
        }
        const id = parseInt(req.params.id);
        const { name, email } = req.body;


        if (!id) {
            return next(createError(400, 'Bad request'))
        }
        const idExistsToupdate = users.find(item => item.id == id);

        if (!idExistsToupdate) {
            return next(createError(404, 'user not found'))
        }

        idExistsToupdate.email = email;
        idExistsToupdate.name = name;

        res.status(200).json(idExistsToupdate)

    })


app.delete('/users/:id', ((req, res, next) => {

    const id = parseInt(req.params.id);
    const indexToDelete = users.findIndex(item => item.id == id);

    if (indexToDelete == -1) {
        return next(createError(404, 'Not found'))
    } const del = users.splice(indexToDelete, 1);
    res.status(200).send({
        message: "Deleted"
    });

}))


app.post('/comments', ((req, res, next) => {
    const content = req.body.text;
    if (!content) {
        return next(createError(400, 'Content found'))
    }

    const textToReturn = content.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    const output = textToReturn.replace(/<[^>]+>/g, '').trim();
    res.status(201).send({ text: output })
}));


app.get('/proxy/:url', async (req, res, next) => {
    const targetUrlStr = decodeURIComponent(req.params.url);
    console.log(targetUrlStr);

    let url;
    try {
        url = new URL(targetUrlStr);
        if (url.protocol === 'https:') {
            return next(createError(400, 'HTTPS Not Allowed'));
        }
    } catch (error) {
        return next(createError(400, 'Invalid URL'));
    }

    try {
        const response = await axios.get(url.toString(), {
        });

        const excludedHeaders = ['transfer-encoding', 'content-encoding', 'content-length', 'connection'];

        Object.entries(response.headers)
            .filter(([key]) => !excludedHeaders.includes(key.toLowerCase()))
            .forEach(([key, value]) => res.setHeader(key, value));
        res.status(response.status).json(response.data);
    } catch (err) {
        if (err.response) {
            return next(createError(err.response.status, 'Upstream error'));
        } else if (err.code === 'ECONNABORTED') {
            return next(createError(504, 'Upstream timeout'));
        }
        return next(createError(502, 'Bad Gateway'));
    }
});

const safeFetch = async (url)=> {
    try {
        const response = axios.get(url.toString());
        if (response.status > 200 && response.status < 300) {
            return response.data;
        }
    }
    catch (err) {
        if (err.response) {
            throw new Error('UpstreamError');
        } else if (err.code === 'ECONNABORTED') {
            throw new Error('connection');
        }
        throw new Error('gateway');
    }

};
app.get('/combined', async (req, res, next) => {
    const targetUrl1 = 'http://jsonplaceholder.typicode.com/posts'
    const targetUrl2 = 'http://jsonplaceholder.typicode.com/users'

    
    const [post, user ] = await Promise.all([ axios.get(targetUrl1),
       axios.get(targetUrl2)]);
    
    if(!post && !user){
        next(createError(504, 'external api issue'));
    }

    const  postData = post.data.slice(0,3);
    const userData = user.data;



   const mergeResult = postData.map(post =>{
    const author = userData.find(user => user.id === post.userId)
    return{
        id: post.id,
                title: post.title,
                author: author ? author.username : 'Unknown'
    }
   })

    res.json(mergeResult)
   
    
});


// Catch-all for unknown routes
app.use((req, res, next) => {
    next(createError(404, 'Not Found'));
});

app.use((err, req, res, next) => {

    const status = err.status || 500;
    const message = err.message || 'Internal server error';
    const logMessage = `${new Date().toISOString()} + ${req.method} + ${req.url} + ${err.status} + ${err.message}`
    if (err.stack) {
        console.error(logMessage + err.stack)
    }
    else {
        console.error(logMessage)
    }
    res.status(status).json({ error: message });

})

app.listen(3000, () => {
    console.log('Running in port 3000')
})

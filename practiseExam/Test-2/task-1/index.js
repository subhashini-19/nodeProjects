// Task 1 – User Service with Validation (20 points)

// Create GET /users → return all users (in-memory array).

// Create PUT /users/:id → update name & email.

// name must be min 2 chars.

// email must be valid format.

// Return:

// 422 if validation fails

// 404 if user not found

// 200 with updated user on success




const axios = require('axios');
const express = require('express')
const app = express();
const { body , validationResult } = require('express-validator');
const createError = require('http-errors');

app.use(express.json())

const users = [
    {id : 1 , name : 'UserOne' , email : '1@gmail.com'},
    {id : 2 , name : 'UserTwo' , email : '2@gmail.com'}
]


app.get('/users' , (req, res, next) =>{
    res.status(200).send(users);
})

app.put('/users/:id' ,
body('name').exists().isString().isLength({min: 2}).withMessage('Name Not valid'),
body('email').exists().isEmail().withMessage('Email Not valid')
 ,(req, res, next) =>{

    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return next(createError(422, 'Validation fails'));
    }
    const id = parseInt(req.params.id);
    const { name , email } = req.body;
    const userToUpdate = users.find(item => item.id === id);
    if(!userToUpdate){
        return next(createError(404, 'User not found'));
    }
    else{
        userToUpdate.email = email;
        userToUpdate.name = name;
        res.status(200).send(userToUpdate);
    }
   
})


function sanitizeContent (text){
  const removeScript= text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ' )
 return removeScript.replace(/<[^>]*>/g, ' ').trim();
}

app.post('/comments' , (req, res, next)=>{
    const { text } = req.body;
    if(!text){
        return next(createError(400, 'Text not found'));
    }
    const sanitize= sanitizeContent(text);
    res.status(201).send({"text" : sanitize })

})


app.get('/proxy' , async(req, res, next) =>{
    let {url} = req.query;
    if(!url){
        return next(createError(400, 'Text not found'));
    }
    let targetUrl;
    try{
    targetUrl = new URL(url);
    console.log(targetUrl);
    if(targetUrl.protocol == 'https:'){
        return next(createError(400, 'https not allowed'));
    }
    }
    
    catch(error){
        return next(createError(400, 'Not valid url'));
    }

    try{
        const response = await axios.get(targetUrl , {
            responseType : 'stream',
            timeout : 2500
        });
      
        res.status(response.status);
        const excludedHeaders = ['transfer-encoding', 'content-encoding', 'content-length', 'connection'];
        Object.entries(response.headers).filter(key => !excludedHeaders.includes(key.toLowerCase())
        .forEach(([key, value]) => res.setHeader(key, value)));
        response.data.pipe(res);   
    }
    catch(err){

        if(err.response && err.response.status){
            return next(createError(err.response.status , 'upstream'));
        }else if(err.code === 'ECONNABORTED'){
            return next(createError(504, 'Time out'));
        }
        else{
            return next(createError(502, 'bad gateway'));
        }
    }

})


app.get('/combined-news', async(req, res, next)=>{
    
    const targetUrl2= 'http://jsonplaceholder.typicode.com/posts'

    const targetUrl1 = 'http://jsonplaceholder.typicode.com/users'

    try{
        const [ users , posts ] = await Promise.all([
            axios.get(targetUrl1),
            axios.get(targetUrl2)
        ])

        const postData = posts.data.slice(0,3);
        const userData = users.data;

        console.log(userData)
        
        const mergedData = postData.map(item =>{
            const user = userData.find(postItem => postItem.id == item.userId)
            
             return{
                id  : user.id, 
                title : item.title,
                author : user.name
             }
            
        })
        res.status(200).send(mergedData)
    }
    catch(err){
        console.log(err)
        if(err.response && err.response.status){
            return next(createError(err.response.status , 'upstream'));
        }else if(err.code === 'ECONNABORTED'){
            return next(createError(504, 'Time out'));
        }
        else{
            console.log(err)
            return next(createError(502, 'bad gateway'));
        }
    }

   

})
app.use((req, res, next) =>{
    next(createError(404, 'Not found'))
})
app.use((err, req, res, next) =>{
    const status = err.status || 500;
    const message = err.message || 'Internal server error';
    const logMessage = `${new Date().toISOString() }+  ${req.method} + ${req.url} + ${status} + ${message}`
    if(err.stack){
        console.error (logMessage + err.stack)
    }
    else{
        console.error(logMessage);
    }
    res.status(status).send({error :message});
})



app.listen(3000,() =>{
console.log('Server started sucessfully')
})
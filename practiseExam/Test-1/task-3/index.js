const express = require('express')
const app = express()
const createError = require('http-errors')
const PORT = process.env.PORT || 3000;


app.use(express.json())

app.post('/comments', (req, res, next) =>{
    const comments = req.body.text;
    if(!comments){
        return next(createError(400 , 'Bad request'))
    }
    const santizedContent = comments && comments.replace(/<[^>]*>/g, '');
    res.status(201).json({ text : santizedContent})

})

// Catch-all for unknown routes
app.use((req, res, next) => {
    next(createError(404, 'Not Found'));
  });

app.use((err, req, res, next )=>{

    const status = err.status || 500;
    const message = err.message || 'Internal server error';
    const logMessage = `${new Date().toISOString()} + ${req.method} + ${req.url} + ${err.status} + ${err.message}`
    if(err.stack) {
        console.error(logMessage + err.stack)
    }
    else{
        console.error(logMessage)
    }
    res.status(status).json({error: message});

})

app.listen(PORT, ()=>{
    console.log('Running in port 3000')
})
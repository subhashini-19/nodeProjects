const express = require('express')
const app= express()
const createError = require('http-errors');
const axios = require('axios');



app.get('/external-news', async(req, res, next)=>{
    try{
        const targetUrl = 'http://jsonplaceholder.typicode.com/posts'
        const response = await axios.get(targetUrl , {
            timeout : 2500
        })
        const test = response.data.slice(0, 5).map(({ id, title }) => ({ id, title }));;
    
       res.status(200).send(test);
    }
    catch(err){
        if(err.response)return next(createError(err.response.status, 'Upsteram errr'));
        if (err.code === 'ECONNABORTED') return next(createError(504, 'Upstream timeout'));
        return next(createError(502, 'Bad gateway'));
    }
   
});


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

app.listen(3000, ()=>{
    console.log('Running in port 3000')
})
const express = require('express')
const axios = require('axios')
const createError = require('http-errors');
require('dotenv').config()
const PORT = process.env.PORT || 3000;
const app = express();

app.get('/', async(req, res, next)=>{
    const url = req.query.url;

    if(!url){
        return next(createError(400,'Bad request'))
    }

    let targetUrl = null;
    try{
     targetUrl = new URL(url);
     if(targetUrl.protocol !== 'http:'){
        return next(createError(400,'Bad request - only http allowed'))
    }
    }
    catch(error){
        return next(createError(400,'Bad request - Not valid url'))
    }

    try{

        const response = await axios.get(url.toString(), 
        )

        res.send({
            status: response.status,
            headers : response.headers,
            body: response.data
        })
        //const response = await axios.get(targetUrl, {
        //     responseType: 'stream',
        //     timeout: 5200 // respond quickly
        // })

        // res.status(response.status);

        // for ([key, value] of Object.entries(response.headers)) {
        //     res.setHeader(key, value)
        // }
        // response.data.pipe(res);
    }
    catch(error){

        if(error.response){
            return next(createError(error.response.status , 'Upstream error'))
        }
        else if(error.code === 'ECONNABORTED'){
            return next(createError(504 , 'Time out'))
        }else{
            return next(createError(502 , 'bad gateway'))
        }

    }
})


app.all('/', (req, res) => {
    if (req.method !== 'GET') {
        res.status(404).send('Not Found')
    }
})


app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message  || 'Internal server error'
    console.log(`${new Date().toISOString() + req.method + err.status + err.message}`)
    res.status(status).send({ error : err.message})
})


app.listen(PORT , ()=>{
    console.log('started')
})


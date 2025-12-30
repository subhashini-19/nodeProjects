const express = require('express');
const createError = require('http-errors');
const stream= require('./stream')

const app = express();
app.use(express.json());

app.get('/data', async(req, res, next)=>{
    const response = await stream();
    response.pipe(res);
})

app.listen(3000, ()=>{
    console.log('Sever started ')
})
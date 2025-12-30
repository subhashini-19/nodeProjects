const express = require('express');
const createError = require('http-errors');
const data = require('./data.js')
const app = express();

app.get('/', async (req, res) => {
    const test = await data();
    res.status(200).send(test)
});

app.post('/',(req, res, next) => {
    next(createError(405))
});

app.use((req, res , next)=>{
    return next(createError(404)) 
});

app.use((err, req, res, next) => {

    res.status(err.status || 500).send({ error: err.message })

    console.log(`[${new Date().toISOString()}]  ${req.method}  ${err.status}  ${err.message}`)
})



module.exports = app;



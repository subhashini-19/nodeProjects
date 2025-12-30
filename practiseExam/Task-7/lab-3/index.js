const express = require('express');
const createError = require('http-errors')
const data = require('./data.js');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json())


app.get('/' , (req, res, next)=>{
    res.status(200).send({ message : 'succcess'});
});

app.post('/', (req, res, next)=>{
    return next(createError(405, 'Not Allowed'));
 })

app.use('/', (req, res, next)=>{
   return next(createError(404 , 'Not found'));
})

app.use((err, req, res, next )=>{

    const status = err.status || 500;
    const message = err.message || 'Internal server error';
    const log = `[${new Date().toISOString()}] ${req.method} ${req.url} ${JSON.stringify(message)}`;
    res.status(status).send({ error : message})

});

app.listen(PORT , ()=>{
    console.log('Server started on port 3000')
})
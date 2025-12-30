const express = require('express');
const app = express();
const createError = require('http-errors');
const PORT = process.env.PORT || 3000;

app.get('/' , (req, res) =>{
    res.status(200).send('OK')
})

app.use((req, res, next)=>{

    if(req.method != 'GET'){
        next(createError(405))
        return;
    }
})

app.use((err, req, res, next )=>{
    res.status(err.status || 500).send(err.message)

})


app.listen(PORT ,() =>{
    console.log("Started")
})
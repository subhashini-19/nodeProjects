const express = require('express');
const path = require('path');
const app = express();
const stream = require('./stream.js')



app.get('/data' , async (req, res) =>{
    res.type('html')
    stream().pipe(res)
})


  app.listen(3000 , ()=>{
    console.log('started')
  })


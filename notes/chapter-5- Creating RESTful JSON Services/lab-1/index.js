const express = require('express')
const app = express();
const createError = require('http-errors')
const PORT = process.env.PORT || 3000;
const model = require('./model.js')

app.use(express.json());

app.get( '/boat/:id', (req, res, next) => {

    const requestedId = req.params.id
    model.boat.read(requestedId , (error, data) =>{
        if(error){
            if (error.message == 'not found'){
                next(createError(404));
            } else if(error.message == 'unknown'){
                next(createError(500));
            }
           
        }
        else{
            res.status(200).send(data)
        }
       
    })
})

app.use((req, res, next )=>{
    if(req.method != 'GET'){
      next(createError(405))
      return
    }
    next(createError(404));
}
);

app.use((err, req, res, next) => {
    console.log(`${new Date().toISOString() + req.method + err.status + err.message}`)
    res.status(err.status || 500).send(err.message)
})


app.listen(PORT ,() =>{
    console.log("Started")
})
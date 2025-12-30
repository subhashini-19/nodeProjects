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


app.post('/boat' , (req, res, next)=>{
    const id = model.boat.uid();
    const  data = req.body.data;
    model.boat.create(id, data, (error)=>{
        if(error){
            if (error.message == 'resource exists'){
                next(createError(409));
            } else if(error.message == 'unknown'){
                next(createError(500));
            }
           
        }
        else{
            res.status(201).send({id})
        }
    })
})


app.delete('/boat/:id' , (req, res, next)=>{
   
    const  id = req.params.id;
    model.boat.del(id,(error, data)=>{
        if(error){
            if (error.message == 'not found'){
                next(createError(404));
            } else if(error.message == 'unknown'){
                next(createError(500));
            }
        }
        else{
            res.status(204).send({})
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
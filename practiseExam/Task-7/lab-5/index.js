const express = require('express');
const createError = require('http-errors');
const model = require('./model.js')

const app = express()
app.use(express.json())

const PORT = process.env.PORT || 4000;

app.get('/boat/:id', (req, res, next)=>{

    const requestedId = parseInt(req.params.id);
    // if(isNaN(requestedId)){
    //     return next(createError(500));
    // }
    model.boat.read(requestedId , (error, data) =>{
        if(error){
            if (error.message == 'not found'){
                return next(createError(404));
            } else if(error.message == 'unknown'){
                return next(createError(500));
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
                return next(createError(409));
            } else if(error.message == 'unknown'){
                return next(createError(500));
            }
           
        }
        else{
            res.status(201).send({id})
        }
    })
})


app.delete('/boat/:id', (req, res, next)=>{
    const requestedId = parseInt(req.params.id);
    
    modal.boat.del(requestedId, (error, data) =>{
        if(error){
            if (error.message == 'not found'){
                return next(createError(404));
            } else if(error.message == 'unknown'){
                return next(createError(500));
            }
        }
        else{
            res.status(204).send({})
        }
       

    });
})

app.use((req, res, next )=>{
    return next(createError(404));
});

app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message  || 'Internal server error'
    console.log(`${new Date().toISOString() + req.method + err.status + err.message}`)
    res.status(status).send({ error : err.message})
})


app.listen(PORT , ()=>{
    console.log('started')
})

    
    
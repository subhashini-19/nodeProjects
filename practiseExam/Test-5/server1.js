const express = require('express')
const app = express()
const data = require('./data.json')

app.use(express.json())

const items =[{
    "id" : 12,
    "name" : "subha"
},
{
    "id" : 132,
    "name": "abi"
}]

app.get('/health', ((req, res)=>{
 res.json({ "status": "ok" })
}));

app.get('/users/:id' , ((req, res)=>{
    const data = items.find(i => i.id === parseInt(req.params.id))
     if(!data)
     {
        res.status(404).send("not found id");
     }
     res.send(data);
}));

app.post('/users' , ((req, res)=>{

    if (!id || !name) {
        return res.status(400).json({ error: "id and name are required" });
      }
    const newData = {
        id : req.body.id,
        name : req.body.name

    }
    const data = items.find(i => i.id === parseInt(newData.id))
     if(data)
     {
        return res.status(400).send("data already exsists");
     }
     else{
        items.push(newData)
        res.status(201).send('Data inserted');
     }
    
}));



app.put('/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const data = items.find(i => i.id === id);
  
    if (!data) {
      return res.status(404).send("Object not found"); // better use 404
    }
  
    // Update existing object
    data.name = req.body.name ?? data.name;
  
    res.status(200).send({
      message: "Data updated",
      updated: data
    });
  });

  app.delete('/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const data = items.findIndex(i => i.id === id);
  
    if (data !== -1) {
      return res.status(404).send("Object not found TO DELETE"); // better use 404
    }
  
    // Update existing object
    const deleteed = items.splice(data , 1)
  
    res.status(200).send({
      message: "Deleted",
      updated: deleteed[0]
    });
  });

app.listen(3000)
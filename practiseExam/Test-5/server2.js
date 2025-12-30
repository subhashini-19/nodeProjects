const express = require("express")
const app = express()
app.use(express.json());


let comments = [];
let commentid = 1;

app.post("/comments" , (req, res)=>{

    let text = req.body.text;
    if(!text){
        return res.status(400).json({
            error :'Input text not found'
        })
    }

    let content = text.replace(/<[^>]*>/g ,'');

    let newcomment = {
        id : commentid++,
        text : content

    }
    comments.push(newcomment);
    res.status(201).json(newcomment);

});


app.get('/comments/:id', (req, res)=>{
    let id = comments.find(c => c.id === parseInt(req.params.id))
    if(!id){
        return res.status(404).json({error : "id not found"})
    }
    res.json(id);
})


app.post('/login', (req, res)=>{
    let username = req.body.username ;
    let pwd = req.body.password;
    if(!username || !pwd ){
        return res.status(400).json({error :  'Required fileds not found'})
    }
    if(username === "iniyan" && pwd ==="feb8"){
        return res.json({token : "abc123"})
    }
    return res.status(401).json({error :  'invalid useername'})
})


app.get('/secure', (req, res)=>{
    let auth = req.headers['authorization'];
 
    if(auth && auth === "Bearer abc123"){
        res.json({  "secret": "Node.js is awesome" })
    }

   return res.status(403).json({error :  'forbidden'})
})
app.listen(3000)
const express = require('express')
const router = express.Router();


router.get('/' , (req, res) =>{
    res.status(200).json({ status: "ok"});
})

router.get('/name' , (req, res) =>{
     const name = req.query.name;
    res.status(200).json(textFormat(name));
})

router.get('/body' , (req, res) =>{
    const name = req.body.input;
   res.status(200).json(textFormat(name));
})

function textFormat(name){
return name.replace(/<[^>]*>/g, '');
}

function escape(str) {
    return str.replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#39;");
  }
  
  


module.exports = router;
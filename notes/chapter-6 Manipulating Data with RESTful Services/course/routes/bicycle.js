var express = require('express');
var router = express.Router();
var model = require('../model');

router.get('/:id', function(req, res, next) {
  model.bicycle.read(parseInt(req.params.id), (err, result) =>
 {
    if (err) {
      if (err.message === 'not found') next();
      else next(err);
    } else {
      res.send(result);
    }
  });

});


router.get('/:id', function(req, res, next) {
  model.bicycle.read(parseInt(req.params.id), (err, result) =>
 {
    if (err) {
      if (err.message === 'not found') next();
      else next(err);
    } else {
      res.send(result);
    }
  });

});



router.post('/', (req, res, next)=>{

  var id = model.bicycle.uid();
  model.bicycle.create(id, req.body.data, (err) =>{

    if(err){
      if(err.message === 'resource exists'){
         next(createError(409));
      }
      else{
         next(err);
      }
    }
    else{
      res.status(201).send({id})
    }

  })
})

module.exports = router;
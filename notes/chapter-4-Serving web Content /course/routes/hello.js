var express = require('express');
var router = express.Router();
const path = require('path');

router.get('/', function(req, res, next) {
  var greeting = 'greeting' in req.query ?
    req.query.greeting :
    'Hello';
//  res.render('hello', { greeting: greeting });
  res.sendFile(path.join(__dirname, '../views/hello.html'));
});

module.exports = router;
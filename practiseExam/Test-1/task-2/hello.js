const http = require('http');

http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain');
  res.end('hello world');
}).listen(5005, () => {
  console.log('Server running on port 5005');
});


// const express = require('express')
// const app = express();

// app.use(req, res =>{
//   res.setHeader('Content-Type', 'text/plain');
//   res.send('hello world');
// })
// app.listen(3000);
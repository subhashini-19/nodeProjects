const http = require('http');

http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain');
  res.end('hello world');
}).listen(5005, () => {
    console.log('Server running on port 5005');
});

const express = require('express')
const { createProxyMiddleware } = require('http-proxy-middleware')

const app = express()

// Any request to /api/* gets forwarded to the target server
app.use(
  '/api',
  createProxyMiddleware({
    target: 'http://localhost:4000',
    changeOrigin: true,
    pathRewrite: { '^/api': '' },  // strips '/api' from path
  })
)
app.use((req, res) => {
    res.status(404).send('Use /api/* for proxy requests');
  });

app.listen(3000, () => console.log('Proxy running on port 3000'))
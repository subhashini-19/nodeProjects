'use strict'

const express = require('express')
const axios = require('axios')
const createError = require('http-errors')

const app = express()
const PORT = process.env.PORT || 3000

// Only support GET requests on '/'
app.get('/', async (req, res, next) => {
  const target = req.query.url

  // Check if url query parameter is provided
  if (!target){
    return next(createError(400, 'Missing url query parameter'))
  }
   

  // Ensure it is HTTP (no HTTPS required)
  try {
    const parsed = new URL(target)
    if (parsed.protocol !== 'http:') return next(createError(400, 'Only HTTP URLs allowed'))
  } catch {
    return next(createError(400, 'Invalid URL'))
  }

  try {
    // Fetch upstream URL
    const response = await axios.get(target, {
      responseType: 'stream',
      timeout: 1200 // respond quickly
    })

    // Set upstream status code
    res.status(response.status)

    // Forward all headers from upstream
    for (const [key, value] of Object.entries(response.headers)) {
      res.setHeader(key, value)
    }

    // Stream body directly to client
    response.data.pipe(res)

  } catch (err) {
    // Upstream returned an error status
    if (err.response) return next(createError(err.response.status, 'Upstream error'))
    if (err.code === 'ECONNABORTED') return next(createError(504, 'Upstream timeout'))
    return next(createError(502, 'Bad gateway'))
  }
})

// All other routes return 404 Not Found
app.all('*', (req, res) => {
  res.status(404).send('Not Found')
})

// Global error handler
app.use((err, req, res, next) => {
  res.status(err.status || 500).send(err.message)
})

app.listen(PORT, () => console.log(`HTTP GET-only transparent proxy running on http://localhost:${PORT}`))

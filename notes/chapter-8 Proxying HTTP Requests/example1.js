'use strict'

const express = require('express')
const axios = require('axios')
const { Transform, pipeline } = require('stream')
const util = require('util')
const createError = require('http-errors')


const app = express()
const PORT = process.env.PORT || 3000
const pipelineAsync = util.promisify(pipeline)

// Transform stream to convert chunks to uppercase
const upperTransform = () =>
  new Transform({
    transform(chunk, encoding, callback) {
      this.push(chunk.toString().toUpperCase())
      callback()
    }
  })

app.get('/', async (req, res, next) => {
  const target = (req.query.url || '').trim()
  if (!target) return next(createError(400, 'Missing url query parameter'))

  // Validate URL
  try {
    new URL(target)
  } catch (err) {
    return next(createError(400, 'Invalid URL'))
  }

  try {
    const response = await axios.get(target, {
      responseType: 'stream',
      timeout: 1200 // must respond quickly (<1250ms)
    })

    // Set status and headers
    res.status(response.status)
    for (const [key, value] of Object.entries(response.headers)) {
      res.setHeader(key, value)
    }

    // Pipe upstream → transform → client
    await pipelineAsync(response.data, upperTransform(), res)

  } catch (err) {
    if (err.response) {
      return next(createError(err.response.status, 'Upstream error'))
    } else if (err.code === 'ECONNABORTED') {
      return next(createError(504, 'Upstream timeout'))
    } else {
      return next(createError(502, 'Bad gateway'))
    }
  }
})

// Global error handler
app.use((err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] ${req.method} ${err.status || 500} ${err.message}`)
  res.status(err.status || 500).send(err.message)
})

app.listen(PORT, () => {
  console.log(`Uppercase proxy running on http://localhost:${PORT}`)
})

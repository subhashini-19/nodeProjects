'use strict'

const express = require('express')
const axios = require('axios')
const createError = require('http-errors')

const app = express()
const PORT = process.env.PORT || 3000

app.get('/', async (req, res, next) => {
  // Authentication
  if (req.query.token !== 'abc') return next(createError(401, 'Unauthorized'))

  const upstream = 'https://news.ycombinator.com/'

  try {
    const response = await axios.get(upstream, {
      responseType: 'stream',
      timeout: 1200
    })

    res.status(response.status)
    for (const [key, value] of Object.entries(response.headers)) {
      res.setHeader(key, value)
    }

    response.data.pipe(res)
  } catch (err) {
    if (err.response) return next(createError(err.response.status, 'Upstream error'))
    if (err.code === 'ECONNABORTED') return next(createError(504, 'Upstream timeout'))
    return next(createError(502, 'Bad gateway'))
  }
})

// Global error handler
app.use((err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] ${err.status || 500} ${err.message}`)
  res.status(err.status || 500).send(err.message)
})

app.listen(PORT, () => console.log(`Express proxy running on http://localhost:${PORT}`))

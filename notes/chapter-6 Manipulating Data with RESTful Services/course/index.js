'use strict'
const express = require('express')
const createError = require('http-errors')
var bicycleRouter = require('./routes/bicycle');
const app = express();
app.use(express.json()) 

app.use('/bicycle', bicycleRouter)

app.use((req, res, next) =>
 {
  if (req.method !== 'GET') {
    next(createError(405))
    return
  }
  next(createError(404))
})

app.use((err, req, res, next) =>
 {
  res.status(err.status || 500).json({ error : err.message})
  console.log(`[${new Date().toISOString()}]  ${req.method}  ${err.status}  ${err.message}`)
})


app.listen(3000)
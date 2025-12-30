'use strict'
const express = require('express')
const axios = require('axios')
const createError = require('http-errors')

const app = express()
app.use(express.json())

// Service ports provided by test harness
const BOAT_SERVICE = 'http://localhost:' + process.env.BOAT_SERVICE_PORT
const BRAND_SERVICE = 'http://localhost:' + process.env.BRAND_SERVICE_PORT
const PORT = process.env.PORT || 3002

const safeFetch = async (url) => {
  try {
    const res = await axios.get(url , { timeout: 1250 })
    if (res.status >= 200 && res.status < 300){
      return res.data;
    } 
    else if(res.status == 404) {
      return null;
    }
    else {
      throw new Error('Server Error')
    }
   
    //throw new Error(`Service error ${res.status}`)
  } catch (err) {
    if (err.response && err.response.status === 404) return null
    throw new Error('Server Error')
  }
}
// Aggregator route (must be /:id for JSNSD)
app.get('/:id', async (req, res, next) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return next(createError(400, 'Invalid ID'))
  try {
    // Always fetch boat first
    const boatData = await safeFetch(`${BOAT_SERVICE}/${id}`)

    // If both missing → 404
    if (!boatData) {
      return next(createError(404, 'Boat not found'))
    }

    let brandData = null
    // Only fetch brand if boatData has a brand field
    if (boatData.brand) {
      brandData = await safeFetch(`${BRAND_SERVICE}/${boatData.brand}`)
    }

    if (!brandData) {
      return next(createError(404, 'brand not found'))
    }
    const result = { id }
    if (boatData.color) result.color = boatData.color
    if (brandData && brandData.name) result.brand = brandData.name

    res.json(result)
  } catch (err) {
    next(createError(err, err.message))
  }

})

// Global error handler
app.use((err, req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method}  ${req.url} ${err.status || 500} ${err.message}`)
  res.status(err.status || 500).send(err.message)
})

// Start server on test harness PORT
app.listen(PORT, () => {
  console.log(`Aggregator running on http://localhost:${PORT}`)
})

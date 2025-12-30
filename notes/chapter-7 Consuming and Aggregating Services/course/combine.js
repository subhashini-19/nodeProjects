'use strict'
const express = require('express')
const axios = require('axios')
const app = express()


app.use(express.json())

// URLs of the other two services
const COLOR_SERVICE = 'http://localhost:3000'
const BRAND_SERVICE = 'http://localhost:3001'

// GET /bicycle/:id → aggregate color and brand
app.get('/bicycle/:id', async (req, res) => {
  const id = Number(req.params.id)

  if (isNaN(id)) {
    return res.status(400).send('Invalid ID')
  }

  try {
    // Fetch both services concurrently
    const [colorResp, brandResp] = await Promise.all([
      axios.get(`${COLOR_SERVICE}/${id}`),
      axios.get(`${BRAND_SERVICE}/${id}`)
    ])

    // Combine data
    res.json({
      id,
      color: colorResp.data.color,
      brand: brandResp.data.name
    })

  } catch (err) {
    // Handle errors from either service
    if (err.response) {
      // Service returned 4xx/5xx
      return res.status(err.response.status).send(err.response.statusText)
    }
    res.status(500).send('Internal Server Error')
  }
})

// Start server
const PORT = process.env.PORT || 3002
app.listen(PORT, () => {
  console.log(`Aggregator service running on http://localhost:${PORT}`)
})

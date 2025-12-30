'use strict'
const express = require('express')
const app = express()

const brands = ['Gazelle', 'Batavus', 'Azor', 'Cortina', 'Giant','Sparta']
const MISSING = 3

// GET /:id → returns brand by ID
app.get('/:id', (req, res) => {
  const id = Number(req.params.id)

  if (isNaN(id)) {
    return res.status(400).send('Bad Request')
  }

  if (id === MISSING) {
    return res.status(404).send('Not Found')
  }
  if (id < 0 || id >= brands.length) {
    return res.status(404).send('Not Found')
  }

  res.json({
    id,
    name: brands[id % brands.length]
  })
})

// Start server
const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Service 2: Bicycle brand service running on http://localhost:${PORT}`)
})

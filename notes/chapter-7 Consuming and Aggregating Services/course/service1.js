'use strict'
const express = require('express')
const app = express()

const colors = ['Yellow', 'Red', 'Orange', 'Green', 'Blue', 'Indigo']
const MISSING = 2

// GET /:id → returns color by ID
app.get('/:id', (req, res) => {
  const id = Number(req.params.id)

  if (isNaN(id)) {
    return res.status(400).send('Bad Request')
  }

  if (id === MISSING) {
    return res.status(404).send('Not Found')
  }
  if (id < 0 || id >= colors.length) {
    return res.status(404).send('Not Found')
  }


  res.json({
    id,
    color: colors[id % colors.length]
  })
})

// Start server
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Service 1: Bicycle color service running on http://localhost:${PORT}`)
})

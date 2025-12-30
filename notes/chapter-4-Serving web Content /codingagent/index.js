'use strict'

const express = require('express')
const path = require('path')
const fs = require('fs')
const { Readable } = require('stream')

const app = express()

// -----------------------------
// 1️⃣ Serve static files
// -----------------------------
app.use(express.static(path.join(__dirname, 'public')))
// Now you can access files in ./public like http://localhost:3000/index.html

// -----------------------------
// 2️⃣ Serve dynamic JSON API
// -----------------------------
app.get('/api/data', (req, res) => {
  const dynamicData = {
    message: 'Hello JSNSD Chapter 4',
    timestamp: new Date().toISOString()
  }
  res.json(dynamicData)
})

// -----------------------------
// 3️⃣ Stream a text/data stream
// -----------------------------
app.get('/stream', (req, res) => {
  const data = ['Line 1', 'Line 2', 'Line 3', 'Line 4', 'Line 5']

  res.type('text/plain') // tell the browser it's plain text

  const stream = Readable.from(data.map(line => line + '\n'))
  stream.pipe(res)

  stream.on('end', () => res.end())
})

// -----------------------------
// 4️⃣ Stream a video/audio file
// -----------------------------
app.get('/media', (req, res) => {
  const filePath = path.join(__dirname, 'media/sample.mp4')
  const stat = fs.statSync(filePath)
  const fileSize = stat.size

  const range = req.headers.range
  if (range) {
    // Handle partial content (seek)
    const parts = range.replace(/bytes=/, '').split('-')
    const start = parseInt(parts[0], 10)
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1
    const chunkSize = end - start + 1

    const headers = {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': 'video/mp4'
    }

    res.writeHead(206, headers)
    const stream = fs.createReadStream(filePath, { start, end })
    stream.pipe(res)
  } else {
    // Serve full file
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Content-Type': 'video/mp4'
    })
    fs.createReadStream(filePath).pipe(res)
  }
})

// -----------------------------
// 5️⃣ 404 Handler
// -----------------------------
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' })
})

// -----------------------------
// 6️⃣ Global Error Handler
// -----------------------------
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: err.message })
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${err.status || 500} ${err.message}`)
})

// -----------------------------
// Start the server
// -----------------------------
const PORT = 3000
app.listen(PORT, 'localhost', () => {
  console.log(`Server running on http://localhost:${PORT}`)
})

'use strict'
const express = require('express')
const axios = require('axios')
const app = express()

const COLOR_SERVICE = 'http://localhost:3000'
const BRAND_SERVICE = 'http://localhost:3001'

// GET /bicycle/:id → resilient aggregation
app.get('/bicycle/:id', async (req, res) => {
    const id = Number(req.params.id)

    if (isNaN(id)) {
        return res.status(400).send('Invalid ID')
    }

    // Helper to call a service safely
    const safeFetch = async (url) => {
        try {
            const response = await axios.get(url)
            if (response.status >= 200 && response.status < 300) {
                return response.data
            } else {
                return null
            }

        } catch (err) {
            // If service responds with error, return null instead of throwing
            return null
        }
    }

    // Helper to fetch a service safely
    const safeFetchusinggot = async (url) => {
        try {
            const response = await got(url, { responseType: 'json', throwHttpErrors: false })
            // Only return body if status is 2xx
            if (response.statusCode >= 200 && response.statusCode < 300) {
                return response.body
            }
            return null
        } catch (err) {
            // Network errors
            return null
        }
    }

    // Fetch both services concurrently
    const [colorData, brandData] = await Promise.all([
        safeFetch(`${COLOR_SERVICE}/${id}`),
        safeFetch(`${BRAND_SERVICE}/${id}`)
    ])

    // If both failed → return 404
    if (!colorData && !brandData) {
        return res.status(404).send('Data not found')
    }

    // Merge results (include only what’s available)
    const result = { id }
    if (colorData) result.color = colorData.color
    if (brandData) result.brand = brandData.name

    res.json(result)
})

// Start server
const PORT = process.env.PORT || 3002
app.listen(PORT, () => {
    console.log(`Resilient Aggregator running on http://localhost:${PORT}`)
})

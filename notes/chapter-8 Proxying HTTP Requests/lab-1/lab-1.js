

const express = require('express')
const createError = require('http-errors')
const app = express()
const axios = require('axios')
require('dotenv').config()
const PORT = process.env.PORT || 3000;



app.get('/', async (req, res, next) => {

    const targetUrl = (req.query.url || '').trim();

    if (!targetUrl) {
        next(createError(400, 'Bad request '))
    }

    let parsedUrl = null;
    try {
        parsedUrl = new URL(targetUrl);
        if (parsedUrl.protocol !== 'http:') return next(createError(400, 'Only HTTP URLs allowed'))
    } catch (err) {
        next(createError(400, 'Bad request'))
    }

    try {
        const response = await axios.get(parsedUrl, {
            responseType: 'stream',
            timeout: 5200 // respond quickly
        })

        res.status(response.status);

        for ([key, value] of Object.entries(response.headers)) {
            res.setHeader(key, value)
        }
        response.data.pipe(res);

    }
    catch (err) {
        console.log(err)
        if (err.response) return next(createError(err.response.status, 'Upstream error'))
        if (err.code === 'ECONNABORTED') return next(createError(504, 'Upstream timeout'))
        return next(createError(502, 'Bad gateway'))

    }



    // Your proxy logic here
})

app.all('/', (req, res) => {
    if (req.method !== 'GET') {
        res.status(404).send('Not Found')
    }
})

app.use((err, req, res, next) => {
    console.log(`${new Date().toISOString()} + ${req.method} + ${err.status} + ${err.message} `)
    res.status(err.status || 500).send(err.message || 'Sever error')
})


app.listen(PORT, () => {
    console.log(`Uppercase proxy running on http://localhost:${PORT}`)
})
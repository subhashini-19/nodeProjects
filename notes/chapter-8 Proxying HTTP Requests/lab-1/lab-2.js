// axios-proxy.js
const express = require('express');
const axios = require('axios');
const https = require('https');

const app = express();
app.use(express.json()); // parse JSON bodies

const TARGET = 'https://jsonplaceholder.typicode.com'; // backend server

// Proxy all /api requests
app.use('/', async (req, res) => {
    try {
        const agent = new https.Agent({  
            rejectUnauthorized: false
        });
        // Construct backend URL
        const url = `${TARGET}${req.path}`; // strips /api automatically

        // Forward request to backend
        const response = await axios({
            method: req.method,
            httpsAgent: agent,
            url: url,
            headers: { ...req.headers, host: 'jsonplaceholder.typicode.com' },
            data: req.body,
            validateStatus: () => true, // forward all HTTP status codes
        });

        // Forward headers (excluding hop-by-hop headers)
        const excludedHeaders = ['transfer-encoding', 'content-encoding', 'content-length', 'connection'];
        Object.entries(response.headers)
            .filter(([key]) => !excludedHeaders.includes(key.toLowerCase()))
            .forEach(([key, value]) => res.setHeader(key, value));

        // Send status and data
        res.status(response.status).send(response.data);
    } catch (err) {
        console.error('Proxy error:', err.message);
        res.status(502).send({ error: 'Bad Gateway', message: err.message });
    }
});

// Fallback for routes not matching /api
app.use((req, res) => {
    res.status(404).send('Use /api/* for proxy requests');
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Axios proxy running on http://localhost:${PORT}`));

'use strict';

const express = require('express');
const createError = require('http-errors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// --- Task 1: User Service with Validation ---
const { body, validationResult } = require('express-validator');
const users = [
    { id: 1, name: 'subha', email: 'test@gmail.com' },
    { id: 2, name: 'abi', email: 'abi@gmail.com' }
];

app.post('/users',
    body('name').exists().isString().isLength({ min: 2 }).withMessage('Name not valid'),
    body('email').exists().isEmail().withMessage('Email not valid'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return next(createError(422,  'Eamil or name invalid'));
        }

        const { name, email } = req.body;
        const id = users.length + 1;
        const user = { id, name, email };
        users.push(user);

        res.status(201).json(user);
    }
);

// --- Task 2: Proxy Service ---
app.get('/proxy', async (req, res, next) => {
    const url = req.query.url;
    if (!url) return next(createError(400, 'Bad request: missing url'));

    let targetUrl;
    try {
        targetUrl = new URL(url);
        if (targetUrl.protocol === 'https:') {
            return next(createError(400, 'Bad request: HTTPS URLs not allowed'));
        }
    } catch (err) {
        return next(createError(400, 'Bad request: invalid URL'));
    }

    try {
        const response = await axios.get(targetUrl.toString(), {
            responseType: 'stream',
            timeout: 2500
        });

        res.status(response.status);
        for (const [key, value] of Object.entries(response.headers)) {
            res.setHeader(key, value);
        }

        response.data.pipe(res);
    } catch (err) {
        if (err.response) return next(createError(err.response.status, 'Upstream error'));
        else if (err.code === 'ECONNABORTED') return next(createError(504, 'Upstream timeout'));
        else return next(createError(502, 'Bad gateway'));
    }
});

// --- Task 3: Comments Service with Sanitization ---
app.post('/comments', (req, res, next) => {
    const comments = req.body.text;
    if (!comments) return next(createError(400, 'Bad request'));

    const sanitizedContent = comments.replace(/<[^>]*>/g, '');
    res.status(201).json({ text: sanitizedContent });
});

// --- Task 5: External News Fetch & Transform ---
app.get('/external-news', async (req, res, next) => {
    const targetUrl = 'http://jsonplaceholder.typicode.com/posts';
    try {
        const response = await axios.get(targetUrl, { timeout: 2500 });
        const transformed = response.data.slice(0, 5).map(({ id, title }) => ({ id, title }));
        res.status(200).json(transformed);
    } catch (err) {
        next(err);
    }
});

// --- Task 4: Catch-all for unknown routes (404) ---
app.use((req, res, next) => {
    next(createError(404, 'Not Found'));
});

// --- Global Error Handler ---
app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message || 'Internal server error';
    const logMessage = `${new Date().toISOString()} + ${req.method} + ${req.url} + ${status} + ${message}`;
    
    if (err.stack) console.error(logMessage, err.stack);
    else console.error(logMessage);

    res.status(status).json({ error: message });
});

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`JSNSD Lab Practice Server running on port ${PORT}`);
});

'use strict';

const express = require('express');
const createError = require('http-errors');
const axios = require('axios');
const { body, validationResult } = require('express-validator');

const app = express();
const PORT = 3000;

app.use(express.json());

// ------------------ In-Memory Data Stores ------------------
const users = [
    { id: 1, name: "user1", email: "1@gmail.com" },
    { id: 2, name: "user2", email: "1@gmail.com" },
    { id: 3, name: "user3", email: "1@gmail.com" },
    { id: 4, name: "user4", email: "2@gmail.com" }
];

const comments = [];
let requestsServed = 0;

// ------------------ Middleware ------------------
app.use((req, res, next) => {
    requestsServed++;
    next();
});

// ------------------ Task A: User Service ------------------

// GET /users
app.get('/users', (req, res) => res.status(200).json(users));

// PUT /users/:id
app.put('/users/:id',
    body('name').exists().isLength({ min: 2 }).withMessage('Name invalid'),
    body('email').exists().isEmail().withMessage('Email invalid'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return next(createError(422, JSON.stringify(errors.array())));

        const id = parseInt(req.params.id);
        const { name, email } = req.body;

        const userToUpdate = users.find(u => u.id === id);
        if (!userToUpdate) return next(createError(404, 'User not found'));

        userToUpdate.name = name;
        userToUpdate.email = email;

        res.status(200).json(userToUpdate);
    }
);

// DELETE /users/:id
app.delete('/users/:id', (req, res, next) => {
    const id = parseInt(req.params.id);
    const index = users.findIndex(u => u.id === id);

    if (index === -1) return next(createError(404, 'User not found'));

    users.splice(index, 1);
    res.status(200).json({ message: 'Deleted' });
});

// ------------------ Task B: Comments ------------------
app.post('/comments', (req, res, next) => {
    const { text } = req.body;
    if (!text) return next(createError(400, 'Content not found'));

    const sanitizedText = text
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, '')
        .trim();

    comments.push(sanitizedText);
    res.status(201).json({ text: sanitizedText });
});

// ------------------ Task C: Parameterized Proxy ------------------
app.get('/proxy/:url', async (req, res, next) => {
    const targetUrlStr = decodeURIComponent(req.params.url);

    let url;
    try {
        url = new URL(targetUrlStr);
        if (url.protocol === 'https:') return next(createError(400, 'HTTPS Not Allowed'));
    } catch (err) {
        return next(createError(400, 'Invalid URL'));
    }

    try {
        const response = await axios.get(url.toString(), { responseType: 'stream', timeout: 2500 });

        res.status(response.status);
        for (const [key, val] of Object.entries(response.headers)) {
            res.setHeader(key, val);
        }

        response.data.pipe(res);
    } catch (err) {
        if (err.response) return next(createError(err.response.status, 'Upstream error'));
        if (err.code === 'ECONNABORTED') return next(createError(504, 'Upstream timeout'));
        return next(createError(502, 'Bad Gateway'));
    }
});

// ------------------ Task D: Combined News ------------------
app.get('/combined-news', async (req, res, next) => {
    try {
        const [postsRes, usersRes] = await Promise.all([
            axios.get('http://jsonplaceholder.typicode.com/posts'),
            axios.get('http://jsonplaceholder.typicode.com/users')
        ]);

        const posts = postsRes.data.slice(0, 3);
        const usersData = usersRes.data;

        const combined = posts.map(post => {
            const author = usersData.find(u => u.id === post.userId);
            return {
                id: post.id,
                title: post.title,
                author: author ? author.username : 'Unknown'
            };
        });

        res.status(200).json(combined);
    } catch (err) {
        next(createError(502, 'Failed to fetch external data'));
    }
});

// ------------------ Task E: Health & Metrics ------------------
app.get('/healthz', (req, res) => res.status(200).json({ status: 'ok' }));

app.get('/metrics', (req, res) => {
    res.status(200).json({
        usersCount: users.length,
        commentsCount: comments.length,
        requestsServed
    });
});

// ------------------ Catch-all 404 ------------------
app.use((req, res, next) => next(createError(404, 'Not Found')));

// ------------------ Global Error Handler ------------------
app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message || 'Internal server error';
    console.error(`${new Date().toISOString()} + ${req.method} + ${req.url} + ${status} + ${message}`);
    res.status(status).json({ error: message });
});

// ------------------ Start Server ------------------
app.listen(PORT, () => console.log(`JSNSD Practice App running on port ${PORT}`));

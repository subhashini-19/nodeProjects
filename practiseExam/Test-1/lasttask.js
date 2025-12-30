const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory data stores (example from previous tasks)
const users = [
    { id: 1, name: "user1", email: "1@gmail.com" },
    { id: 2, name: "user2", email: "1@gmail.com" },
    { id: 3, name: "user3", email: "1@gmail.com" },
    { id: 4, name: "user4", email: "2@gmail.com" }
];

const comments = []; // store comments for metrics

// Request counter middleware
let requestsServed = 0;
app.use((req, res, next) => {
    requestsServed++;
    next();
});

// --- GET /healthz ---
app.get('/healthz', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

// --- GET /metrics ---
app.get('/metrics', (req, res) => {
    res.status(200).json({
        usersCount: users.length,
        commentsCount: comments.length,
        requestsServed
    });
});

// --- Example POST /comments to track metrics ---
app.post('/comments', (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Content not found' });

    // Strip scripts and HTML tags
    const sanitizedText = text
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, '')
        .trim();

    comments.push(sanitizedText);
    res.status(201).json({ text: sanitizedText });
});

// --- Catch-all 404 ---
app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
});

// --- Start server ---
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

'use strict';

const express = require('express');
const createError = require('http-errors');
const { body, validationResult } = require('express-validator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Sample users
const users = [
    { id: 1, name: "user1", email: "1@gmail.com" },
    { id: 2, name: "user2", email: "1@gmail.com" },
    { id: 3, name: "user3", email: "1@gmail.com" },
    { id: 4, name: "user4", email: "2@gmail.com" }
];

// --- GET /users ---
app.get('/users', (req, res) => {
    res.status(200).json(users);
});

// --- PUT /users/:id ---
app.put('/users/:id',
    body('name').exists().isLength({ min: 2 }).withMessage('Name invalid'),
    body('email').exists().isEmail().withMessage('Email invalid'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return next(createError(422, JSON.stringify(errors.array())));
        }

        const id = parseInt(req.params.id);
        const { name, email } = req.body;

        const userToUpdate = users.find(u => u.id === id);
        if (!userToUpdate) {
            return next(createError(404, 'User not found'));
        }

        userToUpdate.name = name;
        userToUpdate.email = email;

        res.status(200).json(userToUpdate);
    }
);

// --- DELETE /users/:id ---
app.delete('/users/:id', (req, res, next) => {
    const id = parseInt(req.params.id);
    const indexToDelete = users.findIndex(u => u.id === id);

    if (indexToDelete === -1) {
        return next(createError(404, 'User not found'));
    }

    users.splice(indexToDelete, 1);
    res.status(200).json({ message: "Deleted" });
});

// --- Catch-all 404 ---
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
    console.log(`User Service running on port ${PORT}`);
});

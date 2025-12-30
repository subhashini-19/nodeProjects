'use strict';

const express = require('express');
const axios = require('axios');
const { body, validationResult } = require('express-validator');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const createError = require('http-errors');
const { Readable, Transform, pipeline } = require('stream');
const util = require('util');
const pipelineAsync = util.promisify(pipeline);

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 10,
  message: { error: 'Too many requests, try again later.' }
});
app.use(limiter);

// -----------------------------
// In-memory storage
// -----------------------------
const users = [
  { id: 1, name: 'jack', email: 'user1@gmail.com' },
  { id: 2, name: 'nick', email: 'user2@gmail.com' }
];

// -----------------------------
// Task 1 – User Management
// -----------------------------
app.get('/users', (req, res) => {
  res.status(200).json(users);
});

app.get('/users/:id', (req, res, next) => {
  const id = parseInt(req.params.id);
  const user = users.find(u => u.id === id);
  if (!user) return next(createError(404, 'Not Found'));
  res.status(200).json(user);
});

app.post(
  '/users',
  body('name').isString().isLength({ min: 2 }),
  body('email').isEmail(),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createError(400, 'Bad Request'));
    }

    const { name, email } = req.body;

    // Task 5 – Input Sanitization
    const maliciousPattern = /<\s*script.*?>.*?<\s*\/\s*script\s*>/gi;
    if (maliciousPattern.test(name) || maliciousPattern.test(email)) {
      return next(createError(422, 'Unprocessable Entity'));
    }

    if (users.find(u => u.email === email)) {
      return next(createError(409, 'Conflict'));
    }

    const newUser = {
      id: users.length + 1,
      name,
      email
    };
    users.push(newUser);
    res.status(201).json(newUser);
  }
);

// -----------------------------
// Task 2 – Proxy Service
// -----------------------------
app.get('/', async (req, res, next) => {
  const target = req.query.url;
  if (!target) return next(createError(400, 'Bad Request'));

  let parsed;
  try {
    parsed = new URL(target);
    if (parsed.protocol !== 'http:') {
      return next(createError(400, 'Only HTTP URLs are allowed'));
    }
  } catch {
    return next(createError(400, 'Invalid URL'));
  }

  try {
    const response = await axios.get(parsed.toString());
    res.json({
      status: response.status,
      headers: response.headers,
      body: response.data
    });
  } catch (err) {
    return next(createError(502, 'Bad Gateway'));
  }
});

// -----------------------------
// Task 3 – Streaming & Transform
// -----------------------------
app.get('/stream', async (req, res, next) => {
  const words = ['this', 'is', 'a', 'stream', 'of', 'data'];
  const readable = Readable.from(words.map(w => w + '\n'));

  const upperTransform = new Transform({
    transform(chunk, encoding, callback) {
      callback(null, chunk.toString().toUpperCase());
    }
  });

  try {
    await pipelineAsync(readable, upperTransform, res);
  } catch (err) {
    next(err);
  }
});

// -----------------------------
// Task 4 – Global Error Handler
// -----------------------------
app.use((req, res, next) => {
  next(createError(404, 'Not Found'));
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message =
    status === 500 ? 'Internal Server Error' : err.message || 'Error';
  console.error(
    `[${new Date().toISOString()}] ${status} ${req.method} ${req.url}`,
    err.stack || message
  );
  res.status(status).json({ error: message });
});

// -----------------------------
// Start Server
// -----------------------------
app.listen(3000, () => {
  console.log('Server running on port 3000');
});


// Task 1 – User Service with Validation
// Create a service with the following endpoints:
// * POST /users
//     * Accepts JSON { "name": string, "email": string }.
//     * name must be at least 2 chars.
//     * email must be valid.
//     * On success → return 201 Created with saved user JSON.
//     * On invalid input → return 422 with { "error": "Invalid input" }.


const express = require('express');
const app = express();
const userRoutes = require('./routes/users.js');
const createError = require('http-errors');
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/users', userRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal server error';
  const logMessage = `${new Date().toISOString()} + ${req.method} + ${req.url} + ${status} + ${message}`;
  console.error(logMessage);

  res.status(status).json({ error: message });
});

app.listen(PORT, () => {
  console.log(`Running on port ${PORT}`);
});

const express = require('express');
const router = express.Router();
const createError = require('http-errors');
const { body, validationResult } = require('express-validator');

const users = [
  { id: 1, name: 'subha', email: 'test@gmail.com' },
  { id: 2, name: 'abi', email: 'abi@gmail.com' }
];

router.post('/',
  body('name').exists().isString().isLength({ min: 2 }).withMessage('Name not valid'),
  body('email').exists().isEmail().withMessage('Email not valid'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createError(422, JSON.stringify(errors.array())));
    }

    const { name, email } = req.body;
    const id = users.length + 1;
    const user = { id, name, email };
    users.push(user);

    res.status(201).json(user);
  }
);

module.exports = router;

'use strict';
const express = require('express');
const app = express();
const { PORT = 3000 } = process.env;
const createError = require('http-errors')

app.use(express.json()); // parse JSON bodies

// Use the boat router
const boatRouter = require('./routes/boat.js'); // ensure correct path
app.use('/', boatRouter);

app.use((req, res, next )=>{
    if(req.method != 'GET'){
      next(createError(405))
      return
    }
    next(createError(404));
}
);

app.use((err, req, res, next) => {
    console.log(`${new Date().toISOString() + req.method + err.status + err.message}`)
    res.status(err.status || 500).send(err.message)
})

// Fallback route
app.use((req, res) => res.status(404).send({ error: 'Route not found' }));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

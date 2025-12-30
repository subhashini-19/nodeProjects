// 'use strict';
// const express = require('express');
// const model = require('../model');
// const { body, validationResult } = require('express-validator');

// const router = express.Router()

// // POST / → Create
// router.post(
//   '/',
//   [
//     body('data').isObject().withMessage('data must be an object'),
//     body('data.brand').exists().isString(),
//     body('data.color').exists().isString(),
//   ],
//   async (req, res) => {
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

//     const { data } = req.body;
//     const id = uid();
//     await model.create(id, data);
//     res.status(201).json({ id });
//   }
// );

// // DELETE /:id → Delete
// app.delete('/:id', async (req, res) => {
//   const { id } = req.params;
//   try {
//     await modal.del(id);
//     res.status(204).send();
//   } catch (err) {
//     if (err.message === 'not found') return res.status(404).send({ error: 'Not Found' });
//     res.status(500).send({ error: 'Server error' });
//   }
// });

// // GET /:id → Read
// app.get('/:id', async (req, res) => {
//   const { id } = req.params;
//   try {
//     const data = await model.read(id);
//     res.json(data);
//   } catch (err) {
//     if (err.message === 'not found') return res.status(404).send({ error: 'Not Found' });
//     res.status(500).send({ error: 'Server error' });
//   }
// });

// // Fallback route
// app.use((req, res) => res.status(404).send({ error: 'Not Found' }));

// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => console.log(`Express server running on port ${PORT}`));




'use strict';
const express = require('express');
const app = express.Router();
const model = require('../model.js'); // adjust path if needed
const { body, validationResult } = require('express-validator');
const createError = require('http-errors');

app.get( '/boat/:id',
 (req, res, next) => {

  const requestedId = req.params.id
  model.boat.read(requestedId , (error, data) =>{
      if(error){
          if (error.message == 'not found'){
              next(createError(404));
          } else if(error.message == 'unknown'){
              next(createError(500));
          }
         
      }
      else{
          res.status(200).send(data)
      }
     
  })
})


app.post('/boat' , // Validation middleware
[
  body('data').exists().withMessage('data object is required').isObject(),
  body('data.brand').exists().withMessage('brand is required').isString(),
  body('data.color').exists().withMessage('color is required').isString(),
], (req, res, next)=>{

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      return next(createError(400, 'Invalid request body'));
  }
  const id = model.boat.uid();

  const { brand, color } = req.body.data;

    // Strip extra properties before storing
    const dataToStore = { brand, color };
    
 
  model.boat.create(id, dataToStore, (error)=>{
      if(error){
          if (error.message == 'resource exists'){
              next(createError(409));
          } else if(error.message == 'unknown'){
              next(createError(500));
          }
         
      }
      else{
          res.status(201).send({id})
      }
     
  })
})
app.delete('/boat/:id' , (req, res, next)=>{
 
  const  id = req.params.id;
  model.boat.del(id,(error)=>{
      if(error){
          if (error.message == 'not found'){
              next(createError(404));
          } else if(error.message == 'unknown'){
              next(createError(500));
          }
      }
      else{
          res.status(204).send({})
      }
  })
})

module.exports = app;


//// eg-1 body
const { body, param, query, validationResult } = require('express-validator');

app.post(
  '/boat',
  [
    // Ensure `data` exists and is an object
    body('data').exists().withMessage('data is required').isObject(),

    // Ensure `brand` exists and is a string
    body('data.brand')
      .exists().withMessage('brand is required')
      .isString().withMessage('brand must be a string'),

    // Ensure `color` exists and is a string
    body('data.color')
      .exists().withMessage('color is required')
      .isString().withMessage('color must be a string'),

    // Optional: validate that `year` is numeric if provided
    body('data.year').optional().isInt().withMessage('year must be an integer'),
  ],
  (req, res) => {
    // Check validation results
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Continue processing
    res.send('Validation passed!');
  }
);



// quey
app.get(
  '/boats',
  [
    query('limit').optional().isInt({ min: 1 }).withMessage('limit must be a positive integer'),
    query('offset').optional().isInt({ min: 0 }).withMessage('offset must be a non-negative integer')
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    res.send('Query validated');
  }
);


// route param
app.get(
  '/boat/:id',
  [
    param('id').isInt().withMessage('id must be a number')
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    res.send(`Fetching boat ${req.params.id}`);
  }
);


// custom
app.post(
  '/boat',
  [
    body('data.brand').trim().escape(),  // removes leading/trailing spaces & escapes HTML
    body('data.color').trim().escape(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    res.send('Sanitized input ready to store');
  }
);



const express = require('express');
const router = express.Router();
const createError = require('http-errors');

const { param , query , body , validationResult } = require('express-validator')
const users= [
    { id: 1 ,name : 'subha' , eamil: 'test@gmail.com'},
    {id : 2, name : 'abi', email:'abi@gmial.com'}
];


router.post('' , 
body('name').exists().isString().isLength({min:2}).withMessage('Name not valid'),
body('email').exists().isEmail().withMessage('email not valid'),
(req, res, next)=>{

    const error = validationResult(req);
    if(!error.isEmpty()){
        return next(createError(422, 'Invalid input'))
    }
    const { name , email } = req.body;
    const id = users.length + 1;
    const user = {
        id,
        name,
        email
    }
    users.push(user);
    res.status(201).json(user);
})

module.exports = router;
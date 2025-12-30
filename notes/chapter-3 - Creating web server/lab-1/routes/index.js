const { Router } = require('express');
const data = require('../data.js')
const router = Router();


router.use('/', async (req, res)=>{
const test = await data();
res.status(200).json({
    data : test
})
});


module.exports = router;
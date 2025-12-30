
const express = require('express');
const router = express.Router();
const axios = require('axios');
const createError = require('http-errors');


router.get('/', async(req, res, next)=>{


    const urlsParams = req.query.urls;
    if(!urlsParams){
        return next(createError(400 , 'Url not found')) 
    }


    const urls = urlsParams.split(',').map(url => url.trim()).filter(Boolean);
    let invalidUrl;
    try{
        invalidUrl = urls.filter(url => {
            const targetUrl = new URL(url);
            return targetUrl.protocol !== 'http:';
            
        });

    }
    catch(error){
        return next(createError(400 , 'Invalid url')) 
    }


    if(invalidUrl.length > 0){
        return next(createError(400 , 'Not allowed https'))
    }

   

   try{
    const requestUrl = urls.map(url =>{
        return axios.get(url , 
            {timeout : 2000}
        )
       })

    const results = await Promise.allSettled(requestUrl);


    console.log(results)

      let output = {}

    
    results.forEach((result, i) => {
        const url = urls[i];
        if (result.status === 'fulfilled') {
            const data = result.value;
            {
            output[url] = {

                "status" : data.status,
                "body" : data.data,
                "headers": data.headers
            }
          }
        } else {
            output[url] = {

                error: result.reason.message
            }
        }
     });
    
    res.status(200).send(output)
   }
   catch(error){
     return next(createError(500, error.message));

   }

   

    
});




module.exports = router;
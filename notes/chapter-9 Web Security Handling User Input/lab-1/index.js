// 'use strict'
// const express = require('express')
// const app = express()
// const router = express.Router()
// const { PORT = 3000 } = process.env

// // Helper: ensure only a single string is used
// function getSingleParam(param) {
//   if (Array.isArray(param)) {
//     // take the first, or you could throw an error
//     return param[0]
//   }
//   return param
// }

// router.get('/', (req, res) => {
//   // Normalize input to prevent pollution issues
//   const username = getSingleParam(req.query.un || '').trim()

//   setTimeout(() => {
//     res.send(username.toUpperCase())
//   }, 1000)
// })

// app.use(router)

// app.listen(PORT, () => {
//   console.log(`Express server listening on ${PORT}`)
// })


'use strict'
const express = require('express')
const app = express()
const router = express.Router()
const { PORT = 3000 } = process.env
const { Readable , Transform , pipeline } = require('stream');
const util = require('util')
const pipelineAsync = util.promisify(pipeline)


function getSingleParam(param){

    if(Array.isArray(param)){
        return param[0]; // return res.status(400).send('Duplicate parameters not allowed')
    }
    if(typeof param === 'string' ){
        return param;
    }
    return '';

}





router.get('/', (req, res) =>
 {

    const allParam = req.query.un;
    console.log(allParam)
    const name = getSingleParam(allParam || '').trim()

  setTimeout(() =>
 {
   res.send((name).toUpperCase())
   
  }, 1000)
})




const uppercase = () =>{
  return new Transform({
    transform(chunck , encoding,callback){
      callback(null, chunck.toUpperCase())
    }

  })
}

app.use(router)

app.listen(PORT, () =>
 {
  console.log(`Express server listening on ${PORT}`)
})




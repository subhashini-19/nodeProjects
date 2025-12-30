const express = require('express');
const path = require('path');
const app = express();
const indexRoutes = require('./routes/index');
const helloRoutes = require('./routes/hello');
const meRoutes = require('./routes/me');



app.use( '/',indexRoutes );
app.use( '/hello',helloRoutes );
app.use( '/me',meRoutes );


  // app.set('views', path.join(__dirname, 'views'));
  // app.set('view engine', 'html');
  if (process.env.NODE_ENV !== 'production') {
    app.use(express.static(path.join(__dirname, 'views')));
  }
  app.listen(3000 , ()=>{
    console.log('started')
  })


var createError = require('http-errors');
var express = require('express');
var path = require('path');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');



var app = express();
app.set('view engine' , 'ejs')

app.use(function (req, res, next) {
  if (req.socket.remoteAddress == '111.34.55.211') {
    const err = new Error('Forbidden');
    next(createError(403));
    return;
  }
  next(createError(404));
})


app.use('/', indexRouter);
app.use('/users', usersRouter);






// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.status('error');
});

module.exports = app;

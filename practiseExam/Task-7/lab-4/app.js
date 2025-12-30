var createError = require('http-errors');
var express = require('express');
const path = require('path')
var app = express();

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get("/users", (req, res) => {
    const users = [{ id: 1, name: "Alice" }, { id: 2, name: "Bob" }];
    res.render("user", { users });
  });
// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');





app.listen(3000, ()=>{
    console.log('server started')
})




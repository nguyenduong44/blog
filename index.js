const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const ejsLayout = require('express-ejs-layouts')
const session = require('express-session');
const flash = require('connect-flash');

dotenv.config();

const app = express();
const port = 3000;
const route = require('./routes/index');

app.use(express.urlencoded({extended: true}));
app.use(express.json());

// EJS 
app.use(ejsLayout);
app.set("views", path.join(__dirname, "views"));
app.set('view engine', 'ejs');


// STATIC FILE
app.use(express.static(path.join(__dirname, "public")));
// app.use("/admin")

app.use(session({
  secret: 'sagasa',
  resave: false,
  saveUninitialized: true,
}));
app.use(flash());

// Make flash messages available in all views
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  next();
});

route(app);

mongoose.connect(`${process.env.MONGO_DB}`)
  .then(() => {
    console.log("connect DB success");
  })
  .catch((err) => {
    console.log(err);
  })

app.listen(port, () => {
  console.log(`app running on port ${port}`);
});


const multer = require('multer');
const path = require('path');
const express = require('express');

const app = express();
app.use(express.static(path.join(__dirname, "public")));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    
    cb(null, "public/uploads/products/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({storage});

module.exports = upload;

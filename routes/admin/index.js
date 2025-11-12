const express = require('express');
const router = express.Router();

const productRouter = require('./productRouter');
const groupRouter = require('./groupRouter');
const userRouter = require('./userRouter');
const categoryRouter = require('./categoryRouter');

router.get('/dashboard', (req, res) => {
  res.render('admin/dashboard', { 
      title: "Admin Dashboard",
      layout: "./layouts/admin-layout"
  });
});

router.use('/product', productRouter);
router.use('/groups', groupRouter);
router.use('/user', userRouter);
router.use('/category', categoryRouter);

module.exports = router;
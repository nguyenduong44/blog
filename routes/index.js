const adminRouter = require('./admin');
const articleRouter = require('./article');

const routes = app => {
  app.use('/admin', adminRouter);
  app.use('/', articleRouter);
}

module.exports = routes;
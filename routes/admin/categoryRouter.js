const express = require('express');
const router = express.Router();
const categoryController = require('../../controllers/categoryController');
const { validateCategory } = require('../../validators/itemValidate');

router.get('/form/:id?', categoryController.renderForm);
router.post('/add', validateCategory, categoryController.addCategory);
router.post('/edit/:id', validateCategory, categoryController.editCategory);
router.get('/delete/:id', categoryController.deleteCategory);
router.post('/delete', categoryController.deleteMultipleCategory);
router.get('/change-status/:id/:currentStatus', categoryController.changeStatus);
router.post('/change-status/:status', categoryController.changeMultipleStatus);
router.post('/reorder', categoryController.changeOrderingCategory);
router.get('/:status?', categoryController.renderCategory);

module.exports = router;
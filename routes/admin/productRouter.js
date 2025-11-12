const express = require('express');
const productController = require('../../controllers/productController');
const router = express.Router();
const { validateProduct } = require('../../validators/itemValidate');
const upload = require('../../middleware/upload');

router.get('/form/:id?', productController.renderForm);
router.post('/add',upload.single('image'), validateProduct, productController.addProduct);
router.post('/edit/:id', upload.single('image'), validateProduct, productController.editProduct);
router.get('/delete/:id', productController.deleteProduct);
router.post('/delete', productController.deleteMultipleProduct);
router.get('/change-status/:id/:currentStatus', productController.changeStatus);
router.post('/change-status/:status', productController.changeMultipleStatus);
router.post('/reorder', productController.changeOrderingProduct);
router.get('/:status?', productController.renderProduct);

module.exports = router;
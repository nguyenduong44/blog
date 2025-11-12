const express = require('express');
const router = express.Router();
const userController = require('../../controllers/userController');
const { validateUser } = require('../../validators/itemValidate');
const upload = require('../../middleware/upload');

router.get('/form/:id?', userController.renderForm);
router.post('/add', upload.single('avatar'), validateUser, userController.addUser);
router.post('/edit/:id', validateUser, userController.editUser);
router.get('/delete/:id', userController.deleteUser);
router.post('/delete', userController.deleteMultipleUser)
router.get('/change-status/:id/:currentStatus', userController.changeStatus);
router.post('/change-status/:status', userController.changeMultipleStatus);
router.get('/:status?', userController.renderUser);

module.exports = router;
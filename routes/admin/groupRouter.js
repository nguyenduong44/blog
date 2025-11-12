const express = require('express');
const router = express.Router();
const { validateGroup } = require('../../validators/itemValidate');
const groupController = require('../../controllers/groupController');


router.get('/form/:id?', groupController.renderForm);
router.get('/:status?', groupController.renderGroup);
router.post('/add', validateGroup, groupController.addGroup);
router.post('/edit/:id', validateGroup, groupController.editGroup);
router.get('/delete/:id', groupController.deleteGroup);
router.post('/delete', groupController.deleteMultipleGroups);
router.get('/change-status/:id/:currentStatus', groupController.changeStatus);
router.post('/change-status/:status', groupController.changeMultipleStatus);
router.post('/reorder', groupController.changeOrderingGroup);
router.get('/toggle-acp/:id', groupController.toggleACP);

module.exports = router;
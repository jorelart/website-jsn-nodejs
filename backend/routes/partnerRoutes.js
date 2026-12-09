const express = require('express');
const router = express.Router();
const partnerController = require('../controllers/partnerController');
const { verifyToken } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.get('/', partnerController.getAllPartners);
router.post('/', verifyToken, uploadImage.single('logo'), partnerController.createPartner);
router.put('/:id', verifyToken, uploadImage.single('logo'), partnerController.updatePartner);
router.delete('/:id', verifyToken, partnerController.deletePartner);

module.exports = router;

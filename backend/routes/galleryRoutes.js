const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');
const { verifyToken } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.get('/section', galleryController.getSection);
router.put('/section', verifyToken, galleryController.updateSection);
router.get('/items', galleryController.getItems);
router.post('/items', verifyToken, uploadImage.single('image'), galleryController.createItem);
router.put('/items/:id', verifyToken, uploadImage.single('image'), galleryController.updateItem);
router.delete('/items/:id', verifyToken, galleryController.deleteItem);

module.exports = router;

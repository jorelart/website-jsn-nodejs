const express = require('express');
const router = express.Router();
const heroSlideController = require('../controllers/heroSlideController');
const { verifyToken } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.get('/', heroSlideController.getAllSlides);
router.post('/', verifyToken, uploadImage.single('image'), heroSlideController.createSlide);
router.put('/:id', verifyToken, uploadImage.single('image'), heroSlideController.updateSlide);
router.delete('/:id', verifyToken, heroSlideController.deleteSlide);

module.exports = router;

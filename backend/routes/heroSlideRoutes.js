const express = require('express');
const router = express.Router();
const heroSlideController = require('../controllers/heroSlideController');
const { verifyToken } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.get('/', heroSlideController.getAllSlides);
router.post('/', verifyToken, uploadImage.fields([
  { name: 'image_id', maxCount: 1 },
  { name: 'image_en', maxCount: 1 }
]), heroSlideController.createSlide);
router.put('/:id', verifyToken, uploadImage.fields([
  { name: 'image_id', maxCount: 1 },
  { name: 'image_en', maxCount: 1 }
]), heroSlideController.updateSlide);
router.delete('/:id', verifyToken, heroSlideController.deleteSlide);

module.exports = router;

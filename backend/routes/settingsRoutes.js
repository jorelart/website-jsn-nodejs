const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { verifyToken } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.get('/', settingsController.getSettings);
router.put(
  '/',
  verifyToken,
  uploadImage.fields([
    { name: 'logo_light', maxCount: 1 },
    { name: 'logo_dark', maxCount: 1 },
    { name: 'favicon', maxCount: 1 },
    { name: 'hero_image', maxCount: 1 },
    { name: 'about_image', maxCount: 1 }
  ]),
  settingsController.updateSettings
);

module.exports = router;

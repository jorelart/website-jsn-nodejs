const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const { verifyToken } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.get('/', articleController.getAllArticles);
router.get('/:identifier', articleController.getArticleByIdOrSlug);
router.post('/', verifyToken, uploadImage.fields([
  { name: 'thumbnail_id', maxCount: 1 },
  { name: 'thumbnail_en', maxCount: 1 }
]), articleController.createArticle);
router.put('/:id', verifyToken, uploadImage.fields([
  { name: 'thumbnail_id', maxCount: 1 },
  { name: 'thumbnail_en', maxCount: 1 }
]), articleController.updateArticle);
router.delete('/:id', verifyToken, articleController.deleteArticle);

module.exports = router;

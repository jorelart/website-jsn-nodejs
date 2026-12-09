const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const { verifyToken } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.get('/', articleController.getAllArticles);
router.get('/:identifier', articleController.getArticleByIdOrSlug);
router.post('/', verifyToken, uploadImage.single('thumbnail'), articleController.createArticle);
router.put('/:id', verifyToken, uploadImage.single('thumbnail'), articleController.updateArticle);
router.delete('/:id', verifyToken, articleController.deleteArticle);

module.exports = router;

const express = require('express');
const router = express.Router();
const coverageController = require('../controllers/coverageController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', coverageController.getAllPoints);
router.post('/', verifyToken, coverageController.createPoint);
router.put('/:id', verifyToken, coverageController.updatePoint);
router.delete('/:id', verifyToken, coverageController.deletePoint);

module.exports = router;

const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken } = require('../middleware/authMiddleware');
const { uploadReportPdf } = require('../middleware/uploadMiddleware');

router.get('/', reportController.getAllReports);
router.post('/', verifyToken, uploadReportPdf.single('file'), reportController.createReport);
router.put('/:id', verifyToken, uploadReportPdf.single('file'), reportController.updateReport);
router.delete('/:id', verifyToken, reportController.deleteReport);

module.exports = router;

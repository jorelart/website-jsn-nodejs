const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ensureDirectory = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const imageDir = path.join(__dirname, '..', 'uploads', 'images');
const reportDir = path.join(__dirname, '..', 'uploads', 'reports');

ensureDirectory(imageDir);
ensureDirectory(reportDir);

const createStorage = (targetDir, prefix) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeBase = path
        .basename(file.originalname, ext)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40);
      cb(null, `${prefix}-${Date.now()}-${safeBase || 'file'}${ext}`);
    }
  });

const imageFileFilter = (_req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|gif/;
  const extMatch = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimeMatch = allowedTypes.test(file.mimetype);

  if (extMatch && mimeMatch) {
    return cb(null, true);
  }
  cb(new Error('Hanya file gambar (JPG, PNG, WEBP, GIF) yang diperbolehkan.'));
};

const pdfFileFilter = (_req, file, cb) => {
  const isPdf =
    path.extname(file.originalname).toLowerCase() === '.pdf' &&
    file.mimetype === 'application/pdf';

  if (isPdf) {
    return cb(null, true);
  }
  cb(new Error('Hanya dokumen berformat PDF yang diperbolehkan.'));
};

const uploadImage = multer({
  storage: createStorage(imageDir, 'img'),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: imageFileFilter
});

const uploadReportPdf = multer({
  storage: createStorage(reportDir, 'report'),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: pdfFileFilter
});

module.exports = {
  uploadImage,
  uploadReportPdf
};

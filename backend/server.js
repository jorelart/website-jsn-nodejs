const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const articleRoutes = require('./routes/articleRoutes');
const reportRoutes = require('./routes/reportRoutes');
const leadRoutes = require('./routes/leadRoutes');
const heroSlideRoutes = require('./routes/heroSlideRoutes');
const coverageRoutes = require('./routes/coverageRoutes');
const partnerRoutes = require('./routes/partnerRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const settingsController = require('./controllers/settingsController');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL
      ? [process.env.FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173']
      : '*',
    credentials: true
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static Uploads Directory (Images & PDF Reports)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'JSN Corporate Telecom CMS API',
    timestamp: new Date().toISOString()
  });
});

app.get('/robots.txt', settingsController.getRobotsTxt);
app.get('/ads.txt', settingsController.getAdsTxt);

// Modular API Routes
app.use('/api/auth', authRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/hero-slides', heroSlideRoutes);
app.use('/api/coverage', coverageRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/gallery', galleryRoutes);

// Global Multer & Server Error Handler
app.use((err, _req, res, _next) => {
  console.error('API Error:', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'Ukuran file melampaui batas maksimum (Gambar: 5MB, PDF: 20MB).'
    });
  }
  return res.status(400).json({
    success: false,
    message: err.message || 'Terjadi kesalahan pada server.'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 JSN Corporate CMS Backend berjalan di http://localhost:${PORT}`);
});

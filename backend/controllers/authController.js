const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.'
      });
    }

    const [rows] = await pool.query('SELECT * FROM admins WHERE email = ? LIMIT 1', [email.trim()]);
    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    const admin = rows[0];
    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    const payload = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'jsn_corporate_cms_super_secret_jwt_key_2026',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    return res.json({
      success: true,
      message: 'Login berhasil.',
      data: {
        token,
        admin: payload
      }
    });
  } catch (error) {
    console.error('Auth Login Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server saat proses autentikasi.'
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM admins WHERE id = ? LIMIT 1',
      [req.admin.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Admin tidak ditemukan.' });
    }

    return res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Get Profile Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat profil admin.' });
  }
};

exports.getDashboardSummary = async (_req, res) => {
  try {
    const [[{ totalArticles }]] = await pool.query('SELECT COUNT(*) AS totalArticles FROM articles');
    const [[{ totalLeads }]] = await pool.query('SELECT COUNT(*) AS totalLeads FROM leads');
    const [[{ newLeads }]] = await pool.query("SELECT COUNT(*) AS newLeads FROM leads WHERE status = 'New'");
    const [[{ totalReports }]] = await pool.query('SELECT COUNT(*) AS totalReports FROM corporate_reports');
    const [[{ totalPillars }]] = await pool.query('SELECT COUNT(*) AS totalPillars FROM business_pillars');
    const [[{ totalHeroSlides }]] = await pool.query('SELECT COUNT(*) AS totalHeroSlides FROM hero_slides');
    const [[{ totalCoveragePoints }]] = await pool.query('SELECT COUNT(*) AS totalCoveragePoints FROM coverage_points');
    const [[{ totalPartners }]] = await pool.query('SELECT COUNT(*) AS totalPartners FROM partners');

    const [recentLeads] = await pool.query(
      'SELECT id, submission_type, company_name, pic_name, pic_email, interested_pillar, status, created_at FROM leads ORDER BY created_at DESC LIMIT 5'
    );

    const [recentArticles] = await pool.query(
      `SELECT a.id, t.title, t.category, a.published_at, a.is_published
       FROM articles a
       LEFT JOIN article_translations t ON t.article_id = a.id AND t.locale = 'id'
       ORDER BY a.published_at DESC, a.id DESC LIMIT 5`
    );

    return res.json({
      success: true,
      data: {
        counts: {
          articles: totalArticles,
          leads: totalLeads,
          newLeads,
          reports: totalReports,
          pillars: totalPillars,
          heroSlides: totalHeroSlides,
          coveragePoints: totalCoveragePoints,
          partners: totalPartners
        },
        recentLeads,
        recentArticles
      }
    });
  } catch (error) {
    console.error('Dashboard Summary Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat ringkasan dashboard.'
    });
  }
};

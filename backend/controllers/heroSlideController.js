const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

const removeLocalUpload = (fileUrl) => {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) return;
  const fullPath = path.join(__dirname, '..', fileUrl);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
};

exports.getAllSlides = async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const sql = includeInactive
      ? 'SELECT * FROM hero_slides ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY sort_order ASC, id ASC';

    const [rows] = await pool.query(sql);
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get Hero Slides Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar slide hero.'
    });
  }
};

exports.createSlide = async (req, res) => {
  try {
    const {
      badge = '',
      badge_en = '',
      title,
      title_en = '',
      subtitle,
      subtitle_en = '',
      cta_primary_text = 'Jelajahi Layanan',
      cta_primary_text_en = 'Explore Our Business',
      cta_primary_link = '/#business',
      image_url = '',
      sort_order = 0,
      is_active = 1
    } = req.body;

    const finalImageUrl = req.file ? `/uploads/images/${req.file.filename}` : image_url;

    if (!title || !subtitle || !finalImageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Judul, subjudul, dan gambar background hero wajib diisi.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO hero_slides
        (badge, badge_en, title, title_en, subtitle, subtitle_en, cta_primary_text, cta_primary_text_en, cta_primary_link, image_url, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        badge.trim(),
        badge_en.trim(),
        title.trim(),
        title_en.trim(),
        subtitle.trim(),
        subtitle_en.trim(),
        cta_primary_text.trim() || 'Jelajahi Layanan',
        cta_primary_text_en.trim() || 'Explore Our Business',
        cta_primary_link.trim() || '/#business',
        finalImageUrl,
        Number(sort_order) || 0,
        is_active === false || is_active === '0' || is_active === 0 ? 0 : 1
      ]
    );

    const [created] = await pool.query('SELECT * FROM hero_slides WHERE id = ?', [result.insertId]);
    return res.status(201).json({
      success: true,
      message: 'Slide hero berhasil ditambahkan.',
      data: created[0]
    });
  } catch (error) {
    console.error('Create Hero Slide Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan slide hero.'
    });
  }
};

exports.updateSlide = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM hero_slides WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Slide hero tidak ditemukan.' });
    }

    const current = existing[0];
    const {
      badge,
      badge_en,
      title,
      title_en,
      subtitle,
      subtitle_en,
      cta_primary_text,
      cta_primary_text_en,
      cta_primary_link,
      image_url,
      sort_order,
      is_active
    } = req.body;

    let finalImageUrl =
      image_url !== undefined && image_url !== '' ? image_url : current.image_url;
    if (req.file) {
      removeLocalUpload(current.image_url);
      finalImageUrl = `/uploads/images/${req.file.filename}`;
    }

    await pool.query(
      `UPDATE hero_slides SET
        badge = ?,
        badge_en = ?,
        title = ?,
        title_en = ?,
        subtitle = ?,
        subtitle_en = ?,
        cta_primary_text = ?,
        cta_primary_text_en = ?,
        cta_primary_link = ?,
        image_url = ?,
        sort_order = ?,
        is_active = ?
      WHERE id = ?`,
      [
        badge !== undefined ? badge.trim() : current.badge,
        badge_en !== undefined ? badge_en.trim() : current.badge_en,
        title !== undefined ? title.trim() : current.title,
        title_en !== undefined ? title_en.trim() : current.title_en,
        subtitle !== undefined ? subtitle.trim() : current.subtitle,
        subtitle_en !== undefined ? subtitle_en.trim() : current.subtitle_en,
        cta_primary_text !== undefined ? cta_primary_text.trim() : current.cta_primary_text,
        cta_primary_text_en !== undefined
          ? cta_primary_text_en.trim()
          : current.cta_primary_text_en,
        cta_primary_link !== undefined ? cta_primary_link.trim() : current.cta_primary_link,
        finalImageUrl,
        sort_order !== undefined ? Number(sort_order) || 0 : current.sort_order,
        is_active !== undefined
          ? is_active === false || is_active === '0' || is_active === 0
            ? 0
            : 1
          : current.is_active,
        id
      ]
    );

    const [updated] = await pool.query('SELECT * FROM hero_slides WHERE id = ?', [id]);
    return res.json({
      success: true,
      message: 'Slide hero berhasil diperbarui.',
      data: updated[0]
    });
  } catch (error) {
    console.error('Update Hero Slide Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui slide hero.'
    });
  }
};

exports.deleteSlide = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM hero_slides WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Slide hero tidak ditemukan.' });
    }

    removeLocalUpload(existing[0].image_url);
    await pool.query('DELETE FROM hero_slides WHERE id = ?', [id]);

    return res.json({
      success: true,
      message: 'Slide hero berhasil dihapus.'
    });
  } catch (error) {
    console.error('Delete Hero Slide Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus slide hero.'
    });
  }
};

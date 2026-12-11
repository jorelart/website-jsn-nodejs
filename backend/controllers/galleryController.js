const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

const isActiveValue = (value) => !(value === false || value === '0' || value === 0);

const removeLocalImage = (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  const fullPath = path.resolve(__dirname, '..', `.${imageUrl}`);
  const uploadsRoot = path.resolve(__dirname, '..', 'uploads') + path.sep;
  if (fullPath.startsWith(uploadsRoot)) fs.unlink(fullPath, () => {});
};

exports.getSection = async (_req, res) => {
  try {
    await pool.query('INSERT IGNORE INTO gallery_section_settings (id) VALUES (1)');
    const [[section]] = await pool.query('SELECT * FROM gallery_section_settings WHERE id = 1');
    return res.json({ success: true, data: section });
  } catch (error) {
    console.error('Get Gallery Section Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat pengaturan gallery.' });
  }
};

exports.updateSection = async (req, res) => {
  try {
    await pool.query('INSERT IGNORE INTO gallery_section_settings (id) VALUES (1)');
    const { is_active, badge_id, badge_en, title_id, title_en, description_id, description_en } = req.body;
    await pool.query(
      `UPDATE gallery_section_settings SET is_active = ?, badge_id = ?, badge_en = ?, title_id = ?, title_en = ?,
       description_id = ?, description_en = ? WHERE id = 1`,
      [
        isActiveValue(is_active) ? 1 : 0,
        String(badge_id || '').trim(),
        String(badge_en || '').trim(),
        String(title_id || '').trim(),
        String(title_en || '').trim(),
        String(description_id || '').trim(),
        String(description_en || '').trim()
      ]
    );
    const [[section]] = await pool.query('SELECT * FROM gallery_section_settings WHERE id = 1');
    return res.json({ success: true, data: section });
  } catch (error) {
    console.error('Update Gallery Section Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan pengaturan gallery.' });
  }
};

exports.getItems = async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const sql = includeInactive
      ? 'SELECT * FROM gallery_items ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM gallery_items WHERE is_active = 1 ORDER BY sort_order ASC, id ASC';
    const [items] = await pool.query(sql);
    return res.json({ success: true, data: items });
  } catch (error) {
    console.error('Get Gallery Items Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat foto gallery.' });
  }
};

exports.createItem = async (req, res) => {
  try {
    const imageUrl = req.file ? `/uploads/images/${req.file.filename}` : String(req.body.image_url || '').trim();
    if (!imageUrl) return res.status(400).json({ success: false, message: 'Pilih gambar atau masukkan URL gambar.' });
    const { alt_id = '', alt_en = '', sort_order = 0, is_active = 1 } = req.body;
    const [result] = await pool.query(
      'INSERT INTO gallery_items (image_url, alt_id, alt_en, sort_order, is_active) VALUES (?, ?, ?, ?, ?)',
      [imageUrl, String(alt_id).trim(), String(alt_en).trim(), Number(sort_order) || 0, isActiveValue(is_active) ? 1 : 0]
    );
    const [[item]] = await pool.query('SELECT * FROM gallery_items WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, data: item });
  } catch (error) {
    console.error('Create Gallery Item Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan foto gallery.' });
  }
};

exports.updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const [[current]] = await pool.query('SELECT * FROM gallery_items WHERE id = ?', [id]);
    if (!current) return res.status(404).json({ success: false, message: 'Foto gallery tidak ditemukan.' });
    const imageUrl = req.file
      ? `/uploads/images/${req.file.filename}`
      : String(req.body.image_url || '').trim() || current.image_url;
    await pool.query(
      `UPDATE gallery_items SET image_url = ?, alt_id = ?, alt_en = ?, sort_order = ?, is_active = ?
       WHERE id = ?`,
      [
        imageUrl,
        req.body.alt_id !== undefined ? String(req.body.alt_id).trim() : current.alt_id,
        req.body.alt_en !== undefined ? String(req.body.alt_en).trim() : current.alt_en,
        req.body.sort_order !== undefined ? Number(req.body.sort_order) || 0 : current.sort_order,
        req.body.is_active !== undefined ? (isActiveValue(req.body.is_active) ? 1 : 0) : current.is_active,
        id
      ]
    );
    if (req.file && current.image_url !== imageUrl) removeLocalImage(current.image_url);
    const [[item]] = await pool.query('SELECT * FROM gallery_items WHERE id = ?', [id]);
    return res.json({ success: true, data: item });
  } catch (error) {
    console.error('Update Gallery Item Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui foto gallery.' });
  }
};

exports.deleteItem = async (req, res) => {
  try {
    const [[item]] = await pool.query('SELECT * FROM gallery_items WHERE id = ?', [req.params.id]);
    if (!item) return res.status(404).json({ success: false, message: 'Foto gallery tidak ditemukan.' });
    await pool.query('DELETE FROM gallery_items WHERE id = ?', [req.params.id]);
    removeLocalImage(item.image_url);
    return res.json({ success: true, message: 'Foto gallery berhasil dihapus.' });
  } catch (error) {
    console.error('Delete Gallery Item Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus foto gallery.' });
  }
};

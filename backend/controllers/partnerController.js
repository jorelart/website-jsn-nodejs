const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

const PARTNER_TYPES = ['partner', 'content', 'client'];

const removeLocalLogo = (logoUrl) => {
  if (!logoUrl || !logoUrl.startsWith('/uploads/')) return;
  const fullPath = path.resolve(__dirname, '..', `.${logoUrl}`);
  const uploadsRoot = path.resolve(__dirname, '..', 'uploads') + path.sep;
  if (!fullPath.startsWith(uploadsRoot)) return;
  fs.unlink(fullPath, () => {});
};

const isActiveValue = (value) =>
  value === undefined || !(value === false || value === '0' || value === 0);

exports.getAllPartners = async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const sql = includeInactive
      ? 'SELECT * FROM partners ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM partners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC';
    const [rows] = await pool.query(sql);
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get Partners Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar partner.' });
  }
};

exports.createPartner = async (req, res) => {
  try {
    const { name, type = 'partner', sort_order = 0, is_active = 1, logo_url = '' } = req.body;
    const logoUrl = req.file ? `/uploads/images/${req.file.filename}` : logo_url.trim();

    if (!name?.trim() || !logoUrl) {
      return res.status(400).json({
        success: false,
        message: 'Nama dan logo wajib diisi.'
      });
    }
    if (!PARTNER_TYPES.includes(type)) {
      return res.status(400).json({ success: false, message: 'Tipe partner tidak valid.' });
    }

    const [result] = await pool.query(
      'INSERT INTO partners (name, type, logo_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), type, logoUrl, Number(sort_order) || 0, isActiveValue(is_active) ? 1 : 0]
    );
    const [rows] = await pool.query('SELECT * FROM partners WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Create Partner Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan partner.' });
  }
};

exports.updatePartner = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM partners WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Partner tidak ditemukan.' });
    }

    const current = existing[0];
    const { name, type, sort_order, is_active, logo_url } = req.body;
    const nextType = type !== undefined ? type : current.type;
    if (!PARTNER_TYPES.includes(nextType)) {
      return res.status(400).json({ success: false, message: 'Tipe partner tidak valid.' });
    }
    const nextLogoUrl = req.file
      ? `/uploads/images/${req.file.filename}`
      : logo_url?.trim() || current.logo_url;

    await pool.query(
      `UPDATE partners SET name = ?, type = ?, logo_url = ?, sort_order = ?, is_active = ?
       WHERE id = ?`,
      [
        name !== undefined ? name.trim() : current.name,
        nextType,
        nextLogoUrl,
        sort_order !== undefined ? Number(sort_order) || 0 : current.sort_order,
        is_active !== undefined ? (isActiveValue(is_active) ? 1 : 0) : current.is_active,
        id
      ]
    );
    if (req.file && current.logo_url !== nextLogoUrl) removeLocalLogo(current.logo_url);
    const [rows] = await pool.query('SELECT * FROM partners WHERE id = ?', [id]);
    return res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Update Partner Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui partner.' });
  }
};

exports.deletePartner = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM partners WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Partner tidak ditemukan.' });
    }
    await pool.query('DELETE FROM partners WHERE id = ?', [id]);
    removeLocalLogo(existing[0].logo_url);
    return res.json({ success: true, message: 'Partner berhasil dihapus.' });
  } catch (error) {
    console.error('Delete Partner Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus partner.' });
  }
};

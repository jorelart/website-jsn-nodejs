const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

const formatBytes = (bytes) => {
  if (!bytes || Number.isNaN(bytes)) return '1.2 MB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const removeLocalUpload = (fileUrl) => {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) return;
  const fullPath = path.join(__dirname, '..', fileUrl);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
};

exports.getAllReports = async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const sql = includeInactive
      ? 'SELECT * FROM corporate_reports ORDER BY year DESC, published_date DESC, id DESC'
      : 'SELECT * FROM corporate_reports WHERE is_active = 1 ORDER BY year DESC, published_date DESC, id DESC';

    const [rows] = await pool.query(sql);
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get Reports Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat dokumen laporan korporat.'
    });
  }
};

exports.createReport = async (req, res) => {
  try {
    const {
      title,
      title_en = '',
      category = 'Annual Report',
      year = new Date().getFullYear().toString(),
      description = '',
      description_en = '',
      file_url = '',
      file_size = '',
      published_date,
      is_active = 1
    } = req.body;

    const finalFileUrl = req.file ? `/uploads/reports/${req.file.filename}` : file_url;
    if (!title || !finalFileUrl) {
      return res.status(400).json({
        success: false,
        message: 'Judul dokumen dan file PDF laporan wajib diunggah.'
      });
    }

    const computedSize = req.file ? formatBytes(req.file.size) : file_size || '2.1 MB';
    const finalDate = published_date || new Date().toISOString().split('T')[0];

    const [result] = await pool.query(
      `INSERT INTO corporate_reports
        (title, title_en, category, year, description, description_en, file_url, file_size, published_date, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        title_en.trim(),
        category,
        year,
        description,
        description_en,
        finalFileUrl,
        computedSize,
        finalDate,
        is_active === false || is_active === '0' || is_active === 0 ? 0 : 1
      ]
    );

    const [created] = await pool.query('SELECT * FROM corporate_reports WHERE id = ?', [result.insertId]);
    return res.status(201).json({
      success: true,
      message: 'Dokumen laporan korporat berhasil ditambahkan.',
      data: created[0]
    });
  } catch (error) {
    console.error('Create Report Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan dokumen laporan.'
    });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM corporate_reports WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Dokumen tidak ditemukan.' });
    }

    const current = existing[0];
    const {
      title,
      title_en,
      category,
      year,
      description,
      description_en,
      file_url,
      file_size,
      published_date,
      is_active
    } = req.body;

    let finalFileUrl = file_url !== undefined && file_url !== '' ? file_url : current.file_url;
    let finalFileSize = file_size || current.file_size;

    if (req.file) {
      removeLocalUpload(current.file_url);
      finalFileUrl = `/uploads/reports/${req.file.filename}`;
      finalFileSize = formatBytes(req.file.size);
    }

    await pool.query(
      `UPDATE corporate_reports SET
        title = ?,
        title_en = ?,
        category = ?,
        year = ?,
        description = ?,
        description_en = ?,
        file_url = ?,
        file_size = ?,
        published_date = ?,
        is_active = ?
      WHERE id = ?`,
      [
        title !== undefined ? title.trim() : current.title,
        title_en !== undefined ? title_en.trim() : current.title_en,
        category !== undefined ? category : current.category,
        year !== undefined ? year : current.year,
        description !== undefined ? description : current.description,
        description_en !== undefined ? description_en : current.description_en,
        finalFileUrl,
        finalFileSize,
        published_date || current.published_date,
        is_active !== undefined
          ? is_active === false || is_active === '0' || is_active === 0
            ? 0
            : 1
          : current.is_active,
        id
      ]
    );

    const [updated] = await pool.query('SELECT * FROM corporate_reports WHERE id = ?', [id]);
    return res.json({
      success: true,
      message: 'Dokumen laporan berhasil diperbarui.',
      data: updated[0]
    });
  } catch (error) {
    console.error('Update Report Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui dokumen laporan.'
    });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM corporate_reports WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Dokumen tidak ditemukan.' });
    }

    removeLocalUpload(existing[0].file_url);
    await pool.query('DELETE FROM corporate_reports WHERE id = ?', [id]);

    return res.json({
      success: true,
      message: 'Dokumen laporan berhasil dihapus.'
    });
  } catch (error) {
    console.error('Delete Report Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus dokumen laporan.'
    });
  }
};

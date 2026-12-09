const pool = require('../config/db');

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const parseFeatures = (features) => {
  if (Array.isArray(features)) return features;
  if (typeof features === 'string') {
    try {
      const parsed = JSON.parse(features);
      if (Array.isArray(parsed)) return parsed;
    } catch (_e) {
      return features
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const formatRow = (row) => ({
  ...row,
  features: parseFeatures(row.features),
  features_en: parseFeatures(row.features_en)
});

exports.getAllServices = async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const sql = includeInactive
      ? 'SELECT * FROM business_pillars ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM business_pillars WHERE is_active = 1 ORDER BY sort_order ASC, id ASC';

    const [rows] = await pool.query(sql);
    return res.json({
      success: true,
      data: rows.map(formatRow)
    });
  } catch (error) {
    console.error('Get Services Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar pilar bisnis.'
    });
  }
};

exports.createService = async (req, res) => {
  try {
    const {
      title,
      title_en = '',
      icon = 'Building2',
      short_description,
      short_description_en = '',
      full_description = '',
      full_description_en = '',
      features = [],
      features_en = [],
      detail_url = '#register',
      sort_order = 0,
      is_active = 1
    } = req.body;

    if (!title || !short_description) {
      return res.status(400).json({
        success: false,
        message: 'Nama pilar bisnis dan deskripsi singkat wajib diisi.'
      });
    }

    const slug = `${slugify(title)}-${Date.now().toString().slice(-4)}`;
    const featuresJson = JSON.stringify(parseFeatures(features));
    const featuresEnJson = JSON.stringify(parseFeatures(features_en));

    const [result] = await pool.query(
      `INSERT INTO business_pillars
        (title, title_en, slug, icon, short_description, short_description_en, full_description, full_description_en, features, features_en, detail_url, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        title_en.trim(),
        slug,
        icon,
        short_description.trim(),
        short_description_en.trim(),
        full_description,
        full_description_en,
        featuresJson,
        featuresEnJson,
        detail_url,
        Number(sort_order) || 0,
        is_active === false || is_active === '0' || is_active === 0 ? 0 : 1
      ]
    );

    const [created] = await pool.query('SELECT * FROM business_pillars WHERE id = ?', [result.insertId]);
    return res.status(201).json({
      success: true,
      message: 'Pilar bisnis berhasil ditambahkan.',
      data: formatRow(created[0])
    });
  } catch (error) {
    console.error('Create Service Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan pilar bisnis.'
    });
  }
};

exports.updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      title_en,
      icon,
      short_description,
      short_description_en,
      full_description,
      full_description_en,
      features,
      features_en,
      detail_url,
      sort_order,
      is_active
    } = req.body;

    const [existing] = await pool.query('SELECT * FROM business_pillars WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Pilar bisnis tidak ditemukan.' });
    }

    const current = existing[0];
    const featuresJson =
      features !== undefined ? JSON.stringify(parseFeatures(features)) : current.features;
    const featuresEnJson =
      features_en !== undefined ? JSON.stringify(parseFeatures(features_en)) : current.features_en;

    await pool.query(
      `UPDATE business_pillars SET
        title = ?,
        title_en = ?,
        icon = ?,
        short_description = ?,
        short_description_en = ?,
        full_description = ?,
        full_description_en = ?,
        features = ?,
        features_en = ?,
        detail_url = ?,
        sort_order = ?,
        is_active = ?
      WHERE id = ?`,
      [
        title !== undefined ? title.trim() : current.title,
        title_en !== undefined ? title_en.trim() : current.title_en,
        icon !== undefined ? icon : current.icon,
        short_description !== undefined ? short_description.trim() : current.short_description,
        short_description_en !== undefined
          ? short_description_en.trim()
          : current.short_description_en,
        full_description !== undefined ? full_description : current.full_description,
        full_description_en !== undefined ? full_description_en : current.full_description_en,
        typeof featuresJson === 'string' ? featuresJson : JSON.stringify(featuresJson),
        typeof featuresEnJson === 'string' ? featuresEnJson : JSON.stringify(featuresEnJson || []),
        detail_url !== undefined ? detail_url : current.detail_url,
        sort_order !== undefined ? Number(sort_order) || 0 : current.sort_order,
        is_active !== undefined
          ? is_active === false || is_active === '0' || is_active === 0
            ? 0
            : 1
          : current.is_active,
        id
      ]
    );

    const [updated] = await pool.query('SELECT * FROM business_pillars WHERE id = ?', [id]);
    return res.json({
      success: true,
      message: 'Pilar bisnis berhasil diperbarui.',
      data: formatRow(updated[0])
    });
  } catch (error) {
    console.error('Update Service Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui pilar bisnis.'
    });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM business_pillars WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Pilar bisnis tidak ditemukan.' });
    }

    return res.json({
      success: true,
      message: 'Pilar bisnis berhasil dihapus.'
    });
  } catch (error) {
    console.error('Delete Service Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus pilar bisnis.'
    });
  }
};

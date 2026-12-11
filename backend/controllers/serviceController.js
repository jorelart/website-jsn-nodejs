const pool = require('../config/db');

const slugify = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const parseFeatures = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try { const parsed = JSON.parse(value); if (Array.isArray(parsed)) return parsed; } catch (_error) {}
    return value.split('\n').map((item) => item.trim()).filter(Boolean);
  }
  return [];
};
const localeOf = (value) => value === 'en' ? 'en' : 'id';
const parseTranslations = (raw, body) => {
  if (raw) {
    try { const result = typeof raw === 'string' ? JSON.parse(raw) : raw; if (result && typeof result === 'object') return result; } catch (_error) {}
  }
  return {
    id: { title: body.title, short_description: body.short_description, full_description: body.full_description, features: body.features, detail_url: body.detail_url },
    en: { title: body.title_en, short_description: body.short_description_en, full_description: body.full_description_en, features: body.features_en, detail_url: body.detail_url_en }
  };
};

const getTranslations = async (db, ids) => {
  if (!ids.length) return new Map();
  const marks = ids.map(() => '?').join(',');
  const [rows] = await db.query(`SELECT * FROM business_pillar_translations WHERE business_pillar_id IN (${marks})`, ids);
  const result = new Map(ids.map((id) => [String(id), {}]));
  rows.forEach((row) => { row.features = parseFeatures(row.features); result.get(String(row.business_pillar_id))[row.locale] = row; });
  return result;
};

const serialize = (row, translations, locale, includeTranslations = false) => {
  const selected = translations[locale] || translations.id || {};
  const fallback = translations.id || {};
  const selectedFeatures = parseFeatures(selected.features);
  return {
    ...row,
    title: selected.title || fallback.title || '',
    slug: selected.slug || fallback.slug || '',
    short_description: selected.short_description || fallback.short_description || '',
    full_description: selected.full_description || fallback.full_description || '',
    features: selectedFeatures.length ? selectedFeatures : parseFeatures(fallback.features),
    detail_url: selected.detail_url || fallback.detail_url || '#register',
    translations: includeTranslations ? translations : undefined,
    locale: translations[locale] ? locale : 'id'
  };
};

exports.getAllServices = async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const locale = localeOf(req.query.lang);
    const [rows] = await pool.query(includeInactive
      ? 'SELECT id, icon, sort_order, is_active, created_at, updated_at FROM business_pillars ORDER BY sort_order ASC, id ASC'
      : 'SELECT id, icon, sort_order, is_active, created_at, updated_at FROM business_pillars WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    const translations = await getTranslations(pool, rows.map((row) => row.id));
    return res.json({ success: true, data: rows.map((row) => serialize(row, translations.get(String(row.id)), locale, includeInactive)) });
  } catch (error) {
    console.error('Get Services Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar pilar bisnis.' });
  }
};

const saveTranslations = async (db, pillarId, translations) => {
  for (const locale of ['id', 'en']) {
    const value = translations[locale] || {};
    const title = String(value.title || '').trim();
    if (!title) {
      if (locale === 'en') await db.query('DELETE FROM business_pillar_translations WHERE business_pillar_id = ? AND locale = ?', [pillarId, locale]);
      continue;
    }
    const slug = String(value.slug || '').trim() || `${slugify(title)}-${locale}-${Date.now().toString().slice(-5)}`;
    await db.query(
      `INSERT INTO business_pillar_translations
        (business_pillar_id, locale, title, slug, short_description, full_description, features, detail_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), slug = VALUES(slug), short_description = VALUES(short_description),
        full_description = VALUES(full_description), features = VALUES(features), detail_url = VALUES(detail_url)`,
      [pillarId, locale, title, slug, String(value.short_description || '').trim(), String(value.full_description || ''),
        JSON.stringify(parseFeatures(value.features)), value.detail_url || '#register']
    );
  }
};

const validateId = (translations) => {
  const id = translations.id || {};
  return Boolean(String(id.title || '').trim() && String(id.short_description || '').trim());
};
const hasEnglishContent = (translation = {}) => Boolean(
  String(translation.title || '').trim() ||
  String(translation.slug || '').trim() ||
  String(translation.short_description || '').trim() ||
  String(translation.full_description || '').trim() ||
  parseFeatures(translation.features).length ||
  (String(translation.detail_url || '').trim() && String(translation.detail_url).trim() !== '#register')
);
const validateTranslations = (translations) => {
  if (!validateId(translations)) return 'Nama dan deskripsi singkat Bahasa Indonesia wajib diisi.';
  const en = translations.en || {};
  if (hasEnglishContent(en) && (!String(en.title || '').trim() || !String(en.short_description || '').trim())) {
    return 'Nama dan deskripsi singkat Bahasa Inggris wajib diisi jika konten English digunakan.';
  }
  return '';
};

exports.createService = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const translations = parseTranslations(req.body.translations, req.body);
    const validationError = validateTranslations(translations);
    if (validationError) return res.status(400).json({ success: false, message: validationError });
    await connection.beginTransaction();
    const [result] = await connection.query('INSERT INTO business_pillars (icon, sort_order, is_active) VALUES (?, ?, ?)',
      [req.body.icon || 'Building2', Number(req.body.sort_order) || 0, req.body.is_active === false || req.body.is_active === '0' || req.body.is_active === 0 ? 0 : 1]);
    await saveTranslations(connection, result.insertId, translations);
    await connection.commit();
    const [rows] = await pool.query('SELECT id, icon, sort_order, is_active, created_at, updated_at FROM business_pillars WHERE id = ?', [result.insertId]);
    const map = await getTranslations(pool, [result.insertId]);
    return res.status(201).json({ success: true, data: serialize(rows[0], map.get(String(result.insertId)), 'id', true) });
  } catch (error) {
    await connection.rollback();
    console.error('Create Service Error:', error);
    return res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'Slug pilar sudah digunakan.' : 'Gagal menambahkan pilar bisnis.' });
  } finally { connection.release(); }
};

exports.updateService = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;
    const [existing] = await connection.query('SELECT * FROM business_pillars WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Pilar bisnis tidak ditemukan.' });
    const translations = parseTranslations(req.body.translations, req.body);
    const validationError = validateTranslations(translations);
    if (validationError) return res.status(400).json({ success: false, message: validationError });
    await connection.beginTransaction();
    await connection.query('UPDATE business_pillars SET icon = ?, sort_order = ?, is_active = ? WHERE id = ?',
      [req.body.icon ?? existing[0].icon, req.body.sort_order !== undefined ? Number(req.body.sort_order) || 0 : existing[0].sort_order,
        req.body.is_active !== undefined ? (req.body.is_active === false || req.body.is_active === '0' || req.body.is_active === 0 ? 0 : 1) : existing[0].is_active, id]);
    await saveTranslations(connection, id, translations);
    await connection.commit();
    const [rows] = await pool.query('SELECT id, icon, sort_order, is_active, created_at, updated_at FROM business_pillars WHERE id = ?', [id]);
    const map = await getTranslations(pool, [id]);
    return res.json({ success: true, data: serialize(rows[0], map.get(String(id)), 'id', true) });
  } catch (error) {
    await connection.rollback();
    console.error('Update Service Error:', error);
    return res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'Slug pilar sudah digunakan.' : 'Gagal memperbarui pilar bisnis.' });
  } finally { connection.release(); }
};

exports.deleteService = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM business_pillars WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Pilar bisnis tidak ditemukan.' });
    return res.json({ success: true, message: 'Pilar bisnis berhasil dihapus.' });
  } catch (error) {
    console.error('Delete Service Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus pilar bisnis.' });
  }
};

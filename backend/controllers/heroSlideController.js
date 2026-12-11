const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

const localeOf = (value) => value === 'en' ? 'en' : 'id';
const removeLocalUpload = (url) => {
  if (!url || !url.startsWith('/uploads/')) return;
  const fullPath = path.resolve(__dirname, '..', `.${url}`);
  const uploadsRoot = path.resolve(__dirname, '..', 'uploads') + path.sep;
  if (fullPath.startsWith(uploadsRoot)) fs.unlink(fullPath, () => {});
};
const parseTranslations = (raw, body) => {
  if (raw) {
    try { const result = typeof raw === 'string' ? JSON.parse(raw) : raw; if (result && typeof result === 'object') return result; } catch (_error) {}
  }
  return {
    id: { badge: body.badge, title: body.title, subtitle: body.subtitle, cta_primary_text: body.cta_primary_text, cta_primary_link: body.cta_primary_link, image_url: body.image_url },
    en: { badge: body.badge_en, title: body.title_en, subtitle: body.subtitle_en, cta_primary_text: body.cta_primary_text_en, cta_primary_link: body.cta_primary_link_en, image_url: body.image_url_en }
  };
};
const validateEnglishTranslation = (translations, files) => {
  const en = translations.en || {};
  const link = String(en.cta_primary_link || '').trim();
  const hasEnglishContent = [en.badge, en.title, en.subtitle, en.cta_primary_text, en.image_url]
    .some((value) => String(value || '').trim()) ||
    (link && link !== '/#business') || Boolean(files?.image_en?.length);
  if (hasEnglishContent && (!String(en.title || '').trim() || !String(en.subtitle || '').trim())) {
    return 'Headline dan deskripsi Bahasa Inggris wajib diisi jika konten English digunakan.';
  }
  return '';
};
const getTranslations = async (db, ids) => {
  if (!ids.length) return new Map();
  const marks = ids.map(() => '?').join(',');
  const [rows] = await db.query(`SELECT * FROM hero_slide_translations WHERE hero_slide_id IN (${marks})`, ids);
  const result = new Map(ids.map((id) => [String(id), {}]));
  rows.forEach((row) => { result.get(String(row.hero_slide_id))[row.locale] = row; });
  return result;
};
const serialize = (row, translations, locale, includeTranslations = false) => {
  const selected = translations[locale] || translations.id || {};
  const fallback = translations.id || {};
  const result = { ...row };
  for (const field of ['badge', 'title', 'subtitle', 'cta_primary_text', 'cta_primary_link', 'image_url']) {
    result[field] = selected[field] || fallback[field] || '';
  }
  result.translations = includeTranslations ? translations : undefined;
  result.locale = translations[locale] ? locale : 'id';
  return result;
};
const saveTranslations = async (db, id, translations, files) => {
  const cleanupUrls = [];
  for (const locale of ['id', 'en']) {
    const value = translations[locale] || {};
    const title = String(value.title || '').trim();
    const [existing] = await db.query('SELECT image_url FROM hero_slide_translations WHERE hero_slide_id = ? AND locale = ?', [id, locale]);
    const current = existing[0];
    if (!title) {
      if (locale === 'en') {
        await db.query('DELETE FROM hero_slide_translations WHERE hero_slide_id = ? AND locale = ?', [id, locale]);
        if (current?.image_url) cleanupUrls.push(current.image_url);
      }
      continue;
    }
    const file = files?.[`image_${locale}`]?.[0];
    const image = file ? `/uploads/images/${file.filename}` : value.image_url !== undefined ? value.image_url || null : current?.image_url || null;
    await db.query(
      `INSERT INTO hero_slide_translations
        (hero_slide_id, locale, badge, title, subtitle, cta_primary_text, cta_primary_link, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE badge = VALUES(badge), title = VALUES(title), subtitle = VALUES(subtitle),
         cta_primary_text = VALUES(cta_primary_text), cta_primary_link = VALUES(cta_primary_link), image_url = VALUES(image_url)`,
      [id, locale, value.badge || '', title, String(value.subtitle || ''), value.cta_primary_text || '', value.cta_primary_link || '/#business', image]
    );
    if (file && current?.image_url && current.image_url !== image) cleanupUrls.push(current.image_url);
  }
  return cleanupUrls;
};
const hasRequiredId = (translations) => Boolean(String(translations.id?.title || '').trim() && String(translations.id?.subtitle || '').trim());

exports.getAllSlides = async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const locale = localeOf(req.query.lang);
    const [rows] = await pool.query(includeInactive
      ? 'SELECT id, sort_order, is_active, created_at, updated_at FROM hero_slides ORDER BY sort_order ASC, id ASC'
      : 'SELECT id, sort_order, is_active, created_at, updated_at FROM hero_slides WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    const translations = await getTranslations(pool, rows.map((row) => row.id));
    return res.json({ success: true, data: rows.map((row) => serialize(row, translations.get(String(row.id)), locale, includeInactive)) });
  } catch (error) {
    console.error('Get Hero Slides Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar slide hero.' });
  }
};

exports.createSlide = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const translations = parseTranslations(req.body.translations, req.body);
    if (!hasRequiredId(translations)) return res.status(400).json({ success: false, message: 'Judul dan subjudul Bahasa Indonesia wajib diisi.' });
    const englishError = validateEnglishTranslation(translations, req.files);
    if (englishError) return res.status(400).json({ success: false, message: englishError });
    await connection.beginTransaction();
    const [result] = await connection.query('INSERT INTO hero_slides (sort_order, is_active) VALUES (?, ?)',
      [Number(req.body.sort_order) || 0, req.body.is_active === false || req.body.is_active === '0' || req.body.is_active === 0 ? 0 : 1]);
    const cleanupUrls = await saveTranslations(connection, result.insertId, translations, req.files);
    await connection.commit();
    for (const url of new Set(cleanupUrls)) {
      const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM hero_slide_translations WHERE image_url = ?', [url]);
      if (!total) removeLocalUpload(url);
    }
    const [rows] = await pool.query('SELECT id, sort_order, is_active, created_at, updated_at FROM hero_slides WHERE id = ?', [result.insertId]);
    const map = await getTranslations(pool, [result.insertId]);
    return res.status(201).json({ success: true, message: 'Slide hero berhasil ditambahkan.', data: serialize(rows[0], map.get(String(result.insertId)), 'id', true) });
  } catch (error) {
    await connection.rollback();
    console.error('Create Hero Slide Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan slide hero.' });
  } finally { connection.release(); }
};

exports.updateSlide = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;
    const [existing] = await connection.query('SELECT * FROM hero_slides WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Slide hero tidak ditemukan.' });
    const translations = parseTranslations(req.body.translations, req.body);
    if (!hasRequiredId(translations)) return res.status(400).json({ success: false, message: 'Judul dan subjudul Bahasa Indonesia wajib diisi.' });
    const englishError = validateEnglishTranslation(translations, req.files);
    if (englishError) return res.status(400).json({ success: false, message: englishError });
    await connection.beginTransaction();
    await connection.query('UPDATE hero_slides SET sort_order = ?, is_active = ? WHERE id = ?',
      [req.body.sort_order !== undefined ? Number(req.body.sort_order) || 0 : existing[0].sort_order,
        req.body.is_active !== undefined ? (req.body.is_active === false || req.body.is_active === '0' || req.body.is_active === 0 ? 0 : 1) : existing[0].is_active, id]);
    const cleanupUrls = await saveTranslations(connection, id, translations, req.files);
    await connection.commit();
    for (const url of new Set(cleanupUrls)) {
      const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM hero_slide_translations WHERE image_url = ?', [url]);
      if (!total) removeLocalUpload(url);
    }
    const [rows] = await pool.query('SELECT id, sort_order, is_active, created_at, updated_at FROM hero_slides WHERE id = ?', [id]);
    const map = await getTranslations(pool, [id]);
    return res.json({ success: true, message: 'Slide hero berhasil diperbarui.', data: serialize(rows[0], map.get(String(id)), 'id', true) });
  } catch (error) {
    await connection.rollback();
    console.error('Update Hero Slide Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui slide hero.' });
  } finally { connection.release(); }
};

exports.deleteSlide = async (req, res) => {
  try {
    const [images] = await pool.query('SELECT image_url FROM hero_slide_translations WHERE hero_slide_id = ?', [req.params.id]);
    const [result] = await pool.query('DELETE FROM hero_slides WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Slide hero tidak ditemukan.' });
    for (const url of new Set(images.map((row) => row.image_url).filter(Boolean))) {
      const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM hero_slide_translations WHERE image_url = ?', [url]);
      if (!total) removeLocalUpload(url);
    }
    return res.json({ success: true, message: 'Slide hero berhasil dihapus.' });
  } catch (error) {
    console.error('Delete Hero Slide Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus slide hero.' });
  }
};

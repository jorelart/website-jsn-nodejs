const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

const locales = ['id', 'en'];
const normalizeLocale = (value) => (value === 'en' ? 'en' : 'id');
const slugify = (text) => String(text || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const isPublished = (value) => !(value === false || value === '0' || value === 0);
const validateEnglishTranslation = (translations, files) => {
  const en = translations.en || {};
  const hasEnglishContent = [en.title, en.slug, en.excerpt, en.content, en.thumbnail_url]
    .some((value) => String(value || '').trim()) || Boolean(files?.thumbnail_en?.length);
  if (hasEnglishContent && !String(en.title || '').trim()) return 'Judul Bahasa Inggris wajib diisi jika konten English digunakan.';
  return '';
};

const removeLocalUpload = (fileUrl) => {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) return;
  const fullPath = path.resolve(__dirname, '..', `.${fileUrl}`);
  const uploadsRoot = path.resolve(__dirname, '..', 'uploads') + path.sep;
  if (fullPath.startsWith(uploadsRoot)) fs.unlink(fullPath, () => {});
};

const parseTranslations = (value, body) => {
  if (value) {
    try {
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (_error) {
      // Invalid or absent JSON falls through to the legacy form fields.
    }
  }
  return {
    id: { title: body.title, slug: body.slug, excerpt: body.excerpt, content: body.content, thumbnail_url: body.thumbnail_url },
    en: { title: body.title_en, slug: body.slug_en, excerpt: body.excerpt_en, content: body.content_en, thumbnail_url: body.thumbnail_url_en }
  };
};

const getTranslationMap = async (connection, articleIds) => {
  if (!articleIds.length) return new Map();
  const marks = articleIds.map(() => '?').join(',');
  const [rows] = await connection.query(
    `SELECT * FROM article_translations WHERE article_id IN (${marks})`, articleIds
  );
  const map = new Map(articleIds.map((id) => [String(id), {}]));
  for (const row of rows) map.get(String(row.article_id))[row.locale] = row;
  return map;
};

const serializeArticle = (row, translations = {}, locale = 'id', includeTranslations = false) => {
  const selected = translations[locale] || translations.id || {};
  const fallback = translations.id || {};
  const localized = {};
  for (const field of ['title', 'slug', 'category', 'excerpt', 'content', 'thumbnail_url']) {
    localized[field] = selected[field] || fallback[field] || '';
  }
  return {
    ...row,
    ...localized,
    translations: includeTranslations ? translations : undefined,
    locale: translations[locale] ? locale : 'id'
  };
};

exports.getAllArticles = async (req, res) => {
  try {
    const includeDrafts = req.query.all === 'true';
    const locale = normalizeLocale(req.query.lang);
    const limit = Number(req.query.limit) || 0;
    let sql = includeDrafts
      ? 'SELECT id, author, published_at, is_published, created_at, updated_at FROM articles ORDER BY published_at DESC, id DESC'
      : 'SELECT id, author, published_at, is_published, created_at, updated_at FROM articles WHERE is_published = 1 ORDER BY published_at DESC, id DESC';
    const params = [];
    if (limit > 0) {
      sql += ' LIMIT ?';
      params.push(limit);
    }
    const [rows] = await pool.query(sql, params);
    const translations = await getTranslationMap(pool, rows.map((row) => row.id));
    const data = rows.map((row) => serializeArticle(row, translations.get(String(row.id)), locale, includeDrafts));
    return res.json({ success: true, data });
  } catch (error) {
    console.error('Get Articles Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar artikel & siaran pers.' });
  }
};

exports.getArticleByIdOrSlug = async (req, res) => {
  try {
    const { identifier } = req.params;
    const locale = normalizeLocale(req.query.lang);
    let articleId = identifier;
    if (!/^\d+$/.test(identifier)) {
      const [matched] = await pool.query(
        `SELECT article_id FROM article_translations WHERE slug = ?
         ORDER BY (locale = ?) DESC LIMIT 1`, [identifier, locale]
      );
      if (!matched.length) return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
      articleId = matched[0].article_id;
    }
    const [rows] = await pool.query(
      'SELECT id, author, published_at, is_published, created_at, updated_at FROM articles WHERE id = ? LIMIT 1',
      [articleId]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
    const translations = await getTranslationMap(pool, [rows[0].id]);
    return res.json({ success: true, data: serializeArticle(rows[0], translations.get(String(rows[0].id)), locale) });
  } catch (error) {
    console.error('Get Single Article Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat detail artikel.' });
  }
};

const saveArticleTranslations = async (connection, articleId, translations, files, sharedCategory) => {
  const cleanupUrls = [];
  const now = Date.now().toString().slice(-6);
  for (const locale of locales) {
    const value = translations[locale] || {};
    const title = String(value.title || '').trim();
    const [existingRows] = await connection.query(
      'SELECT thumbnail_url FROM article_translations WHERE article_id = ? AND locale = ?', [articleId, locale]
    );
    const current = existingRows[0];
    if (!title) {
      if (locale === 'en') {
        await connection.query('DELETE FROM article_translations WHERE article_id = ? AND locale = ?', [articleId, locale]);
        if (current?.thumbnail_url) cleanupUrls.push(current.thumbnail_url);
      }
      continue;
    }
    const file = files?.[`thumbnail_${locale}`]?.[0];
    const thumbnail = file
      ? `/uploads/images/${file.filename}`
      : value.thumbnail_url !== undefined
        ? value.thumbnail_url || null
        : current?.thumbnail_url || null;
    const slug = String(value.slug || '').trim() || `${slugify(title)}-${locale}-${now}`;
    await connection.query(
      `INSERT INTO article_translations
        (article_id, locale, title, slug, category, excerpt, content, thumbnail_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), slug = VALUES(slug), category = VALUES(category),
         excerpt = VALUES(excerpt), content = VALUES(content), thumbnail_url = VALUES(thumbnail_url)`,
      [articleId, locale, title, slug, sharedCategory, String(value.excerpt || '').trim(), String(value.content || ''), thumbnail]
    );
    if (file && current?.thumbnail_url && current.thumbnail_url !== thumbnail) cleanupUrls.push(current.thumbnail_url);
  }
  return cleanupUrls;
};

exports.createArticle = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const translations = parseTranslations(req.body.translations, req.body);
    const idTranslation = translations.id || {};
    const category = String(req.body.category || idTranslation.category || 'Press Release').trim();
    if (!idTranslation.title?.trim() || !idTranslation.excerpt?.trim() || !idTranslation.content?.trim()) {
      return res.status(400).json({ success: false, message: 'Judul, ringkasan, dan isi artikel Bahasa Indonesia wajib diisi.' });
    }
    const englishError = validateEnglishTranslation(translations, req.files);
    if (englishError) return res.status(400).json({ success: false, message: englishError });

    await connection.beginTransaction();
    const [result] = await connection.query(
      'INSERT INTO articles (author, published_at, is_published) VALUES (?, ?, ?)',
      [req.body.author || 'Corporate Communications', req.body.published_at || new Date().toISOString().slice(0, 10), isPublished(req.body.is_published) ? 1 : 0]
    );
    const cleanupUrls = await saveArticleTranslations(connection, result.insertId, translations, req.files, category);
    await connection.commit();
    for (const url of new Set(cleanupUrls)) {
      const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM article_translations WHERE thumbnail_url = ?', [url]);
      if (!total) removeLocalUpload(url);
    }
    const [rows] = await pool.query('SELECT id, author, published_at, is_published, created_at, updated_at FROM articles WHERE id = ?', [result.insertId]);
    const translationMap = await getTranslationMap(pool, [result.insertId]);
    return res.status(201).json({ success: true, message: 'Artikel berita berhasil dipublikasikan.', data: serializeArticle(rows[0], translationMap.get(String(result.insertId)), 'id', true) });
  } catch (error) {
    await connection.rollback();
    console.error('Create Article Error:', error);
    return res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'Slug artikel sudah digunakan.' : 'Gagal menyimpan artikel berita.' });
  } finally {
    connection.release();
  }
};

exports.updateArticle = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;
    const [existing] = await connection.query('SELECT * FROM articles WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
    const translations = parseTranslations(req.body.translations, req.body);
    const idTranslation = translations.id || {};
    if (!idTranslation.title?.trim() || !idTranslation.excerpt?.trim() || !idTranslation.content?.trim()) {
      return res.status(400).json({ success: false, message: 'Judul, ringkasan, dan isi artikel Bahasa Indonesia wajib diisi.' });
    }
    const englishError = validateEnglishTranslation(translations, req.files);
    if (englishError) return res.status(400).json({ success: false, message: englishError });

    await connection.beginTransaction();
    await connection.query(
      `UPDATE articles SET author = ?, published_at = ?, is_published = ? WHERE id = ?`,
      [req.body.author ?? existing[0].author, req.body.published_at || existing[0].published_at,
        req.body.is_published !== undefined ? (isPublished(req.body.is_published) ? 1 : 0) : existing[0].is_published, id]
    );
    const cleanupUrls = await saveArticleTranslations(connection, id, translations, req.files, String(req.body.category || idTranslation.category || 'Press Release').trim());
    await connection.commit();
    for (const url of new Set(cleanupUrls)) {
      const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM article_translations WHERE thumbnail_url = ?', [url]);
      if (!total) removeLocalUpload(url);
    }
    const [rows] = await pool.query('SELECT id, author, published_at, is_published, created_at, updated_at FROM articles WHERE id = ?', [id]);
    const translationMap = await getTranslationMap(pool, [id]);
    return res.json({ success: true, message: 'Artikel berita berhasil diperbarui.', data: serializeArticle(rows[0], translationMap.get(String(id)), 'id', true) });
  } catch (error) {
    await connection.rollback();
    console.error('Update Article Error:', error);
    return res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'Slug artikel sudah digunakan.' : 'Gagal memperbarui artikel.' });
  } finally {
    connection.release();
  }
};

exports.deleteArticle = async (req, res) => {
  try {
    const [translations] = await pool.query('SELECT thumbnail_url FROM article_translations WHERE article_id = ?', [req.params.id]);
    const [result] = await pool.query('DELETE FROM articles WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
    for (const url of new Set(translations.map((row) => row.thumbnail_url).filter(Boolean))) {
      const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM article_translations WHERE thumbnail_url = ?', [url]);
      if (!total) removeLocalUpload(url);
    }
    return res.json({ success: true, message: 'Artikel berita berhasil dihapus.' });
  } catch (error) {
    console.error('Delete Article Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus artikel.' });
  }
};

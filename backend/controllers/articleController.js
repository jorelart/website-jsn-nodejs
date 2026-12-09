const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const removeLocalUpload = (fileUrl) => {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) return;
  const fullPath = path.join(__dirname, '..', fileUrl);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
};

exports.getAllArticles = async (req, res) => {
  try {
    const includeDrafts = req.query.all === 'true';
    const limit = Number(req.query.limit) || 0;

    let sql = includeDrafts
      ? 'SELECT * FROM articles ORDER BY published_at DESC, id DESC'
      : 'SELECT * FROM articles WHERE is_published = 1 ORDER BY published_at DESC, id DESC';

    const params = [];
    if (limit > 0) {
      sql += ' LIMIT ?';
      params.push(limit);
    }

    const [rows] = await pool.query(sql, params);
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get Articles Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar artikel & siaran pers.'
    });
  }
};

exports.getArticleByIdOrSlug = async (req, res) => {
  try {
    const { identifier } = req.params;
    const isNumeric = /^\d+$/.test(identifier);
    const [rows] = await pool.query(
      isNumeric ? 'SELECT * FROM articles WHERE id = ? LIMIT 1' : 'SELECT * FROM articles WHERE slug = ? LIMIT 1',
      [identifier]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
    }

    return res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Get Single Article Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat detail artikel.'
    });
  }
};

exports.createArticle = async (req, res) => {
  try {
    const {
      title,
      title_en = '',
      category = 'Press Release',
      excerpt,
      excerpt_en = '',
      content,
      content_en = '',
      thumbnail_url = '',
      author = 'Corporate Communications',
      published_at,
      is_published = 1
    } = req.body;

    if (!title || !excerpt || !content) {
      return res.status(400).json({
        success: false,
        message: 'Judul, ringkasan (excerpt), dan isi berita wajib diisi.'
      });
    }

    const slug = `${slugify(title)}-${Date.now().toString().slice(-5)}`;
    const finalThumbnail = req.file ? `/uploads/images/${req.file.filename}` : thumbnail_url;
    const finalDate = published_at || new Date().toISOString().split('T')[0];

    const [result] = await pool.query(
      `INSERT INTO articles
        (title, title_en, slug, category, excerpt, excerpt_en, content, content_en, thumbnail_url, author, published_at, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        title_en.trim(),
        slug,
        category,
        excerpt.trim(),
        excerpt_en.trim(),
        content,
        content_en,
        finalThumbnail,
        author,
        finalDate,
        is_published === false || is_published === '0' || is_published === 0 ? 0 : 1
      ]
    );

    const [created] = await pool.query('SELECT * FROM articles WHERE id = ?', [result.insertId]);
    return res.status(201).json({
      success: true,
      message: 'Artikel berita berhasil dipublikasikan.',
      data: created[0]
    });
  } catch (error) {
    console.error('Create Article Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menyimpan artikel berita.'
    });
  }
};

exports.updateArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM articles WHERE id = ?', [id]);

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
    }

    const current = existing[0];
    const {
      title,
      title_en,
      category,
      excerpt,
      excerpt_en,
      content,
      content_en,
      thumbnail_url,
      author,
      published_at,
      is_published
    } = req.body;

    let finalThumbnail = thumbnail_url !== undefined ? thumbnail_url : current.thumbnail_url;
    if (req.file) {
      removeLocalUpload(current.thumbnail_url);
      finalThumbnail = `/uploads/images/${req.file.filename}`;
    }

    await pool.query(
      `UPDATE articles SET
        title = ?,
        title_en = ?,
        category = ?,
        excerpt = ?,
        excerpt_en = ?,
        content = ?,
        content_en = ?,
        thumbnail_url = ?,
        author = ?,
        published_at = ?,
        is_published = ?
      WHERE id = ?`,
      [
        title !== undefined ? title.trim() : current.title,
        title_en !== undefined ? title_en.trim() : current.title_en,
        category !== undefined ? category : current.category,
        excerpt !== undefined ? excerpt.trim() : current.excerpt,
        excerpt_en !== undefined ? excerpt_en.trim() : current.excerpt_en,
        content !== undefined ? content : current.content,
        content_en !== undefined ? content_en : current.content_en,
        finalThumbnail,
        author !== undefined ? author : current.author,
        published_at || current.published_at,
        is_published !== undefined
          ? is_published === false || is_published === '0' || is_published === 0
            ? 0
            : 1
          : current.is_published,
        id
      ]
    );

    const [updated] = await pool.query('SELECT * FROM articles WHERE id = ?', [id]);
    return res.json({
      success: true,
      message: 'Artikel berita berhasil diperbarui.',
      data: updated[0]
    });
  } catch (error) {
    console.error('Update Article Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui artikel berita.'
    });
  }
};

exports.deleteArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM articles WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
    }

    removeLocalUpload(existing[0].thumbnail_url);
    await pool.query('DELETE FROM articles WHERE id = ?', [id]);

    return res.json({
      success: true,
      message: 'Artikel berita berhasil dihapus.'
    });
  } catch (error) {
    console.error('Delete Article Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus artikel berita.'
    });
  }
};

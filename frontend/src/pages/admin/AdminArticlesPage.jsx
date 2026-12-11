import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Upload, Save } from 'lucide-react';
import { articlesApi, resolveAssetUrl } from '../../services/api';
import { confirmDelete, notifyCmsChange } from '../../utils/cmsAlerts';

const EMPTY_TRANSLATION = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  thumbnail_url: ''
};

const EMPTY_ARTICLE = {
  translations: { id: { ...EMPTY_TRANSLATION }, en: { ...EMPTY_TRANSLATION } },
  category: 'Press Release',
  author: 'Corporate Communications',
  published_at: new Date().toISOString().split('T')[0],
  is_published: true
};

const CATEGORIES = [
  'Press Release',
  'Network Expansion',
  'Corporate Action',
  'CSR & Sustainability',
  'Award & Recognition'
];

const AdminArticlesPage = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [thumbFiles, setThumbFiles] = useState({ id: null, en: null });
  const [activeLocale, setActiveLocale] = useState('id');
  const [saving, setSaving] = useState(false);

  const loadArticles = async () => {
    setLoading(true);
    try {
      const res = await articlesApi.getAll({ all: true });
      setArticles(res.data.data || []);
    } catch (err) {
      console.error('Load articles error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_ARTICLE, translations: { id: { ...EMPTY_TRANSLATION }, en: { ...EMPTY_TRANSLATION } }, published_at: new Date().toISOString().split('T')[0] });
    setThumbFiles({ id: null, en: null });
    setActiveLocale('id');
    setModalOpen(true);
  };

  const openEditModal = (art) => {
    setEditingId(art.id);
    setForm({
      translations: art.translations || {
        id: { title: art.title || '', slug: art.slug || '', excerpt: art.excerpt || '', content: art.content || '', thumbnail_url: art.thumbnail_url || '' },
        en: { title: art.title_en || '', slug: art.slug_en || '', excerpt: art.excerpt_en || '', content: art.content_en || '', thumbnail_url: art.thumbnail_url_en || '' }
      },
      category: art.category || 'Press Release',
      author: art.author || 'Corporate Communications',
      published_at: art.published_at || new Date().toISOString().split('T')[0],
      is_published: Boolean(art.is_published)
    });
    setThumbFiles({ id: null, en: null });
    setActiveLocale('id');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const idTranslation = form.translations.id;
    if (!idTranslation.title.trim() || !idTranslation.excerpt.trim() || !idTranslation.content.trim()) {
      notifyCmsChange('warning', 'Judul, ringkasan, dan isi Bahasa Indonesia wajib diisi.');
      setActiveLocale('id');
      return;
    }
    const english = form.translations.en;
    const hasEnglishContent = [english.title, english.slug, english.excerpt, english.content, english.thumbnail_url]
      .some((value) => String(value || '').trim()) || Boolean(thumbFiles.en);
    if (hasEnglishContent && !english.title.trim()) {
      notifyCmsChange('warning', 'Judul Bahasa Inggris wajib diisi jika konten English digunakan.');
      setActiveLocale('en');
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('category', form.category);
      formData.append('translations', JSON.stringify(form.translations));
      formData.append('author', form.author);
      formData.append('published_at', form.published_at);
      formData.append('is_published', form.is_published ? '1' : '0');
      Object.entries(thumbFiles).forEach(([locale, file]) => {
        if (file) formData.append(`thumbnail_${locale}`, file);
      });

      if (editingId) {
        await articlesApi.update(editingId, formData);
      } else {
        await articlesApi.create(formData);
      }

      setModalOpen(false);
      await loadArticles();
      notifyCmsChange('success', editingId ? 'Artikel berhasil diperbarui.' : 'Artikel berhasil ditambahkan.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menyimpan artikel.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!(await confirmDelete('artikel', `Artikel "${title}" akan dihapus permanen.`))) return;
    try {
      await articlesApi.remove(id);
      await loadArticles();
      notifyCmsChange('success', 'Artikel berhasil dihapus.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menghapus artikel.');
    }
  };

  const currentTranslation = form.translations?.[activeLocale] || EMPTY_TRANSLATION;
  const updateTranslation = (field, value) => setForm((previous) => ({
    ...previous,
    translations: {
      ...previous.translations,
      [activeLocale]: { ...previous.translations[activeLocale], [field]: value }
    }
  }));
  const thumbnailPreview = thumbFiles[activeLocale]
    ? URL.createObjectURL(thumbFiles[activeLocale])
    : resolveAssetUrl(currentTranslation.thumbnail_url);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Media &amp; Press Releases</h2>
          <p className="text-sm text-gray-500">
            Publikasikan berita terbaru, siaran pers korporasi, serta aktivitas perusahaan lengkap dengan thumbnail.
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="btn-primary self-start">
          <Plus className="h-4 w-4" />
          <span>Tulis Artikel Baru</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-sm">
              <thead className="bg-gray-50 text-xs font-extrabold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-6 py-4">Artikel</th>
                  <th className="px-6 py-4">Kategori</th>
                  <th className="px-6 py-4">Tanggal</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {articles.map((art) => (
                  <tr key={art.id} className="hover:bg-gray-50/70">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5 max-w-md">
                        {art.thumbnail_url && (
                          <img
                            src={resolveAssetUrl(art.thumbnail_url)}
                            alt={art.title}
                            className="h-12 w-16 rounded-lg object-cover shrink-0 bg-gray-100"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 line-clamp-1">{art.title}</p>
                          <p className="text-xs text-gray-500 line-clamp-1">{art.excerpt}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-[#1b5ca2]">
                        {art.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-gray-600 whitespace-nowrap">
                      {art.published_at}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          art.is_published
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {art.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(art)}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(art.id, art.title)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3 className="text-lg font-extrabold text-gray-900">
                {editingId ? 'Edit Artikel / Siaran Pers' : 'Publikasi Artikel Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full bg-gray-100 p-1.5 text-gray-500 hover:text-gray-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-corporate"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Tanggal Publikasi
                  </label>
                  <input
                    type="date"
                    value={form.published_at}
                    onChange={(e) => setForm({ ...form, published_at: e.target.value })}
                    className="input-corporate"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Penulis</label>
                  <input
                    type="text"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className="input-corporate"
                  />
                </div>
              </div>

              <div className="flex gap-2 border-b border-gray-100">
                {[['id', 'Bahasa Indonesia (ID)'], ['en', 'English (EN)']].map(([locale, label]) => (
                  <button key={locale} type="button" onClick={() => setActiveLocale(locale)} className={`border-b-2 px-3 py-2 text-xs font-bold ${activeLocale === locale ? 'border-[#227fc0] text-[#1b5ca2]' : 'border-transparent text-gray-500'}`}>
                    {label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Judul Berita {activeLocale === 'id' ? '*' : ''}</label>
                <input type="text" value={currentTranslation.title || ''} onChange={(e) => updateTranslation('title', e.target.value)} className="input-corporate" required={activeLocale === 'id'} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Slug URL (opsional)</label>
                <input type="text" value={currentTranslation.slug || ''} onChange={(e) => updateTranslation('slug', e.target.value)} className="input-corporate" placeholder="Dibuat otomatis dari judul" />
              </div>

              <div className="rounded-xl bg-gray-50 p-4 border border-gray-100 space-y-3">
                <label className="block text-xs font-bold text-gray-700">Thumbnail {activeLocale === 'id' ? '(opsional)' : '(opsional; kosong memakai ID)'}</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-800 hover:border-[#227fc0]">
                    <Upload className="h-4 w-4 text-[#227fc0]" />
                    <span>{thumbFiles[activeLocale]?.name || 'Upload Thumbnail'}</span>
                    <input type="file" accept="image/*" onChange={(e) => setThumbFiles((previous) => ({ ...previous, [activeLocale]: e.target.files?.[0] || null }))} className="hidden" />
                  </label>
                  <input type="text" value={currentTranslation.thumbnail_url || ''} onChange={(e) => updateTranslation('thumbnail_url', e.target.value)} placeholder="URL gambar https://..." className="input-corporate flex-1 py-2 text-xs" />
                </div>
                {thumbnailPreview && <img src={thumbnailPreview} alt="Thumbnail preview" className="h-32 w-full rounded-lg object-cover" />}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Ringkasan Singkat {activeLocale === 'id' ? '*' : ''}</label>
                <textarea rows={2} value={currentTranslation.excerpt || ''} onChange={(e) => updateTranslation('excerpt', e.target.value)} className="input-corporate" required={activeLocale === 'id'} />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Isi Lengkap Berita / Siaran Pers {activeLocale === 'id' ? '*' : ''}</label>
                <textarea rows={6} value={currentTranslation.content || ''} onChange={(e) => updateTranslation('content', e.target.value)} className="input-corporate" required={activeLocale === 'id'} />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#1b5ca2]"
                />
                <span>Langsung publikasikan ke halaman publik</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline-dark px-5 py-2.5 text-xs"
                >
                  Batal
                </button>
                <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5 text-xs">
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Artikel'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminArticlesPage;

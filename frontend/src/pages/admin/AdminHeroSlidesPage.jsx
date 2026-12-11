import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Save, Image as ImageIcon } from 'lucide-react';
import { heroSlidesApi, resolveAssetUrl } from '../../services/api';
import { confirmDelete, notifyCmsChange } from '../../utils/cmsAlerts';

const EMPTY_SLIDE_TRANSLATION = {
  badge: '', title: '', subtitle: '', cta_primary_text: '', cta_primary_link: '/#business', image_url: ''
};
const EMPTY_SLIDE = {
  translations: {
    id: { ...EMPTY_SLIDE_TRANSLATION, badge: 'INFRASTRUKTUR FIBER GENERASI BARU', cta_primary_text: 'Jelajahi Layanan' },
    en: { ...EMPTY_SLIDE_TRANSLATION }
  },
  sort_order: 1,
  is_active: true
};

const AdminHeroSlidesPage = () => {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SLIDE);
  const [imageFiles, setImageFiles] = useState({ id: null, en: null });
  const [activeLocale, setActiveLocale] = useState('id');
  const [saving, setSaving] = useState(false);

  const loadSlides = async () => {
    setLoading(true);
    try {
      const res = await heroSlidesApi.getAll(true);
      setSlides(res.data.data || []);
    } catch (err) {
      console.error('Load hero slides error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlides();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_SLIDE, translations: { id: { ...EMPTY_SLIDE.translations.id }, en: { ...EMPTY_SLIDE.translations.en } }, sort_order: slides.length + 1 });
    setImageFiles({ id: null, en: null });
    setActiveLocale('id');
    setModalOpen(true);
  };

  const openEditModal = (slide) => {
    setEditingId(slide.id);
    setForm({
      translations: slide.translations || {
        id: { badge: slide.badge || '', title: slide.title || '', subtitle: slide.subtitle || '', cta_primary_text: slide.cta_primary_text || '', cta_primary_link: slide.cta_primary_link || '/#business', image_url: slide.image_url || '' },
        en: { badge: slide.badge_en || '', title: slide.title_en || '', subtitle: slide.subtitle_en || '', cta_primary_text: slide.cta_primary_text_en || '', cta_primary_link: slide.cta_primary_link_en || '', image_url: slide.image_url_en || '' }
      },
      sort_order: slide.sort_order || 1,
      is_active: Boolean(slide.is_active)
    });
    setImageFiles({ id: null, en: null });
    setActiveLocale('id');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.translations.id.title.trim() || !form.translations.id.subtitle.trim()) {
      notifyCmsChange('warning', 'Judul dan subjudul Bahasa Indonesia wajib diisi.');
      return;
    }
    const english = form.translations.en;
    const hasEnglishContent = [english.badge, english.title, english.subtitle, english.cta_primary_text, english.image_url]
      .some((value) => String(value || '').trim()) ||
      (String(english.cta_primary_link || '').trim() && english.cta_primary_link !== '/#business') ||
      Boolean(imageFiles.en);
    if (hasEnglishContent && (!english.title.trim() || !english.subtitle.trim())) {
      notifyCmsChange('warning', 'Headline dan deskripsi Bahasa Inggris wajib diisi jika konten English digunakan.');
      setActiveLocale('en');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('translations', JSON.stringify(form.translations));
      formData.append('sort_order', String(form.sort_order));
      formData.append('is_active', form.is_active ? '1' : '0');

      Object.entries(imageFiles).forEach(([locale, file]) => { if (file) formData.append(`image_${locale}`, file); });

      if (editingId) {
        await heroSlidesApi.update(editingId, formData);
      } else {
        await heroSlidesApi.create(formData);
      }

      setModalOpen(false);
      await loadSlides();
      notifyCmsChange('success', editingId ? 'Slide hero berhasil diperbarui.' : 'Slide hero berhasil ditambahkan.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menyimpan slide hero.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!(await confirmDelete('slide hero', `Slide "${title}" akan dihapus permanen.`))) return;
    try {
      await heroSlidesApi.remove(id);
      await loadSlides();
      notifyCmsChange('success', 'Slide hero berhasil dihapus.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menghapus slide hero.');
    }
  };

  const currentTranslation = form.translations?.[activeLocale] || EMPTY_SLIDE_TRANSLATION;
  const updateTranslation = (field, value) => setForm((previous) => ({
    ...previous,
    translations: { ...previous.translations, [activeLocale]: { ...previous.translations[activeLocale], [field]: value } }
  }));
  const previewUrl = imageFiles[activeLocale]
    ? URL.createObjectURL(imageFiles[activeLocale])
    : currentTranslation.image_url
    ? resolveAssetUrl(currentTranslation.image_url)
    : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Full-Bleed Hero Slider</h2>
          <p className="text-sm text-gray-500">
            Kelola daftar slide hero berlebar penuh beserta gambar background, headline, dan tombol CTA.
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="btn-primary self-start">
          <Plus className="h-4 w-4" />
          <span>Tambah Slide Hero</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
        </div>
      ) : slides.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center text-gray-500">
          <ImageIcon className="mx-auto h-10 w-10 text-gray-400 mb-3" />
          <p className="font-bold">Belum ada slide hero. Tambahkan slide pertama Anda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="relative h-52 w-full bg-gray-900 overflow-hidden">
                  <img
                    src={resolveAssetUrl(slide.image_url)}
                    alt={slide.title}
                    className="h-full w-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-950/85 via-gray-900/55 to-transparent" />
                  <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between">
                    <span className="rounded-full bg-brand-gradient px-3 py-0.5 text-[11px] font-extrabold text-white">
                      Slide #{slide.sort_order}
                    </span>
                    <span
                      className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                        slide.is_active
                          ? 'bg-emerald-500 text-white'
                          : 'bg-gray-700 text-gray-300'
                      }`}
                    >
                      {slide.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    {slide.badge && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                        {slide.badge}
                      </span>
                    )}
                    <h3 className="mt-0.5 text-lg font-extrabold leading-snug line-clamp-2">
                      {slide.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">
                    {slide.subtitle}
                  </p>
                  <p className="text-xs font-semibold text-gray-400">
                    CTA:{' '}
                    <span className="text-gray-800 font-bold">{slide.cta_primary_text}</span> →{' '}
                    <code className="text-[#1b5ca2]">{slide.cta_primary_link}</code>
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(slide)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Slide</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(slide.id, slide.title)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3 className="text-lg font-extrabold text-gray-900">
                {editingId ? 'Edit Slide Hero' : 'Tambah Slide Hero Baru'}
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="sm:col-span-3"><p className="text-xs font-semibold text-gray-500">Isi teks dan gambar untuk kedua bahasa pada tab terpisah.</p></div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Urutan</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                    className="input-corporate"
                  />
                </div>
              </div>

              <div className="flex gap-2 border-b border-gray-100">
                {[['id', 'Bahasa Indonesia (ID)'], ['en', 'English (EN)']].map(([locale, label]) => (
                  <button key={locale} type="button" onClick={() => setActiveLocale(locale)} className={`border-b-2 px-3 py-2 text-xs font-bold ${activeLocale === locale ? 'border-[#227fc0] text-[#1b5ca2]' : 'border-transparent text-gray-500'}`}>{label}</button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Badge {activeLocale.toUpperCase()}</label>
                <input type="text" value={currentTranslation.badge || ''} onChange={(e) => updateTranslation('badge', e.target.value)} className="input-corporate" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Headline Utama {activeLocale === 'id' ? '*' : ''}</label>
                <input type="text" value={currentTranslation.title || ''} onChange={(e) => updateTranslation('title', e.target.value)} className="input-corporate" required={activeLocale === 'id'} />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Subheadline / Deskripsi {activeLocale === 'id' ? '*' : ''}</label>
                <textarea rows={3} value={currentTranslation.subtitle || ''} onChange={(e) => updateTranslation('subtitle', e.target.value)} className="input-corporate" required={activeLocale === 'id'} />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Teks Tombol CTA Utama
                  </label>
                  <input
                    type="text"
                    value={currentTranslation.cta_primary_text || ''}
                    onChange={(e) => updateTranslation('cta_primary_text', e.target.value)}
                    className="input-corporate"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Link Tombol CTA (Contoh: /#business, /#coverage, /news)
                  </label>
                  <input
                    type="text"
                    value={currentTranslation.cta_primary_link || ''}
                    onChange={(e) => updateTranslation('cta_primary_link', e.target.value)}
                    className="input-corporate"
                  />
                </div>
              </div>

              {/* Background Image Upload or URL */}
              <div className="rounded-xl bg-gray-50 p-4 border border-gray-100 space-y-3">
                <label className="block text-xs font-bold text-gray-700">
                  Gambar Background Full-Width ({activeLocale.toUpperCase()}, opsional)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-800 hover:border-[#227fc0]">
                    <Upload className="h-4 w-4 text-[#227fc0]" />
                    <span>{imageFiles[activeLocale]?.name || 'Upload File Gambar'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setImageFiles((previous) => ({ ...previous, [activeLocale]: e.target.files?.[0] || null }))}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={currentTranslation.image_url || ''}
                    onChange={(e) => updateTranslation('image_url', e.target.value)}
                    placeholder="Atau tempel URL gambar https://..."
                    className="input-corporate flex-1 py-2 text-xs"
                  />
                </div>

                {previewUrl && (
                  <div className="relative h-36 w-full overflow-hidden rounded-xl border border-gray-200">
                    <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-950/80 via-gray-900/40 to-transparent flex items-end p-3">
                      <span className="text-xs font-bold text-white line-clamp-1">
                        {currentTranslation.title || 'Live Contrast Preview'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#1b5ca2]"
                />
                <span>Aktifkan slide ini pada Auto-Slider halaman utama</span>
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
                  <span>{saving ? 'Menyimpan...' : 'Simpan Slide'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHeroSlidesPage;

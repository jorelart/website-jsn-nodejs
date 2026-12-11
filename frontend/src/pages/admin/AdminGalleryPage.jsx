import React, { useEffect, useState } from 'react';
import { GalleryHorizontalEnd, ImagePlus, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { galleryApi, resolveAssetUrl } from '../../services/api';
import { confirmDelete, notifyCmsChange } from '../../utils/cmsAlerts';

const EMPTY_SECTION = {
  is_active: true,
  badge_id: 'Galeri',
  badge_en: 'Gallery',
  title_id: '',
  title_en: '',
  description_id: '',
  description_en: ''
};

const EMPTY_ITEM = { image_url: '', alt_id: '', alt_en: '', sort_order: 0, is_active: true };

const AdminGalleryPage = () => {
  const [section, setSection] = useState(EMPTY_SECTION);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState(false);
  const [sectionLocale, setSectionLocale] = useState('id');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [imageFile, setImageFile] = useState(null);
  const [itemLocale, setItemLocale] = useState('id');
  const [savingItem, setSavingItem] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sectionResponse, itemsResponse] = await Promise.all([
        galleryApi.getSection(),
        galleryApi.getItems(true)
      ]);
      setSection({ ...EMPTY_SECTION, ...(sectionResponse.data.data || {}) });
      setItems(itemsResponse.data.data || []);
    } catch (error) {
      notifyCmsChange('error', error.response?.data?.message || 'Gagal memuat data gallery.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const saveSection = async (event) => {
    event.preventDefault();
    setSavingSection(true);
    try {
      const response = await galleryApi.updateSection(section);
      setSection({ ...EMPTY_SECTION, ...response.data.data });
      notifyCmsChange('success', 'Pengaturan section gallery berhasil disimpan.');
    } catch (error) {
      notifyCmsChange('error', error.response?.data?.message || 'Gagal menyimpan pengaturan section.');
    } finally {
      setSavingSection(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_ITEM, sort_order: items.length + 1 });
    setImageFile(null);
    setItemLocale('id');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      image_url: item.image_url || '',
      alt_id: item.alt_id || '',
      alt_en: item.alt_en || '',
      sort_order: item.sort_order ?? 0,
      is_active: Boolean(item.is_active)
    });
    setImageFile(null);
    setItemLocale('id');
    setModalOpen(true);
  };

  const saveItem = async (event) => {
    event.preventDefault();
    if (!imageFile && !form.image_url.trim()) {
      notifyCmsChange('warning', 'Pilih gambar atau masukkan URL gambar.');
      return;
    }
    setSavingItem(true);
    try {
      const payload = new FormData();
      payload.append('image_url', form.image_url.trim());
      payload.append('alt_id', form.alt_id.trim());
      payload.append('alt_en', form.alt_en.trim());
      payload.append('sort_order', String(form.sort_order));
      payload.append('is_active', form.is_active ? '1' : '0');
      if (imageFile) payload.append('image', imageFile);
      if (editingId) await galleryApi.updateItem(editingId, payload);
      else await galleryApi.createItem(payload);
      setModalOpen(false);
      await loadData();
      notifyCmsChange('success', editingId ? 'Foto gallery berhasil diperbarui.' : 'Foto gallery berhasil ditambahkan.');
    } catch (error) {
      notifyCmsChange('error', error.response?.data?.message || 'Gagal menyimpan foto gallery.');
    } finally {
      setSavingItem(false);
    }
  };

  const deleteItem = async (item) => {
    if (!(await confirmDelete('foto gallery', 'Foto ini akan dihapus permanen.'))) return;
    try {
      await galleryApi.removeItem(item.id);
      await loadData();
      notifyCmsChange('success', 'Foto gallery berhasil dihapus.');
    } catch (error) {
      notifyCmsChange('error', error.response?.data?.message || 'Gagal menghapus foto gallery.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Gallery</h2>
        <p className="text-sm text-gray-500">Atur tampilan section, terjemahan, dan foto yang muncul pada halaman utama.</p>
      </div>

      <form onSubmit={saveSection} className="space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-gray-900">Pengaturan Section</h3>
            <p className="text-xs text-gray-500">Konten ditampilkan sesuai bahasa situs.</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-gray-700">
            <input type="checkbox" checked={Boolean(section.is_active)} onChange={(event) => setSection({ ...section, is_active: event.target.checked })} className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
            Tampilkan section Gallery
          </label>
        </div>

        <div className="max-w-3xl">
          <div className="mb-4 flex gap-2 border-b border-gray-100">
            {[
              ['id', 'Bahasa Indonesia (ID)'],
              ['en', 'English (EN)']
            ].map(([locale, label]) => (
              <button key={locale} type="button" onClick={() => setSectionLocale(locale)} className={`border-b-2 px-3 py-2 text-xs font-bold ${sectionLocale === locale ? 'border-[#227fc0] text-[#1b5ca2]' : 'border-transparent text-gray-500'}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="space-y-4 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
            <label className="block text-xs font-bold text-gray-700">
              Label kecil ({sectionLocale.toUpperCase()})
              <input value={section[`badge_${sectionLocale}`] || ''} onChange={(event) => setSection({ ...section, [`badge_${sectionLocale}`]: event.target.value })} className="input-corporate mt-1.5" maxLength={100} />
            </label>
            <label className="block text-xs font-bold text-gray-700">
              Judul ({sectionLocale.toUpperCase()})
              <input value={section[`title_${sectionLocale}`] || ''} onChange={(event) => setSection({ ...section, [`title_${sectionLocale}`]: event.target.value })} className="input-corporate mt-1.5" maxLength={255} required />
            </label>
            <label className="block text-xs font-bold text-gray-700">
              Deskripsi ({sectionLocale.toUpperCase()})
              <textarea value={section[`description_${sectionLocale}`] || ''} onChange={(event) => setSection({ ...section, [`description_${sectionLocale}`]: event.target.value })} className="input-corporate mt-1.5 min-h-24 resize-y" rows={3} />
            </label>
          </div>
        </div>
        <div className="flex justify-end border-t border-gray-100 pt-4">
          <button type="submit" disabled={savingSection} className="btn-primary px-6 py-2.5 text-sm">
            <Save className="h-4 w-4" /><span>{savingSection ? 'Menyimpan...' : 'Simpan Section'}</span>
          </button>
        </div>
      </form>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-gray-900">Foto Gallery</h3>
            <p className="text-sm text-gray-500">Kelola gambar, teks alternatif ID/EN, urutan, dan status.</p>
          </div>
          <button type="button" onClick={openCreate} className="btn-primary self-start"><Plus className="h-4 w-4" /><span>Tambah Foto</span></button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" /></div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center text-gray-500">
            <GalleryHorizontalEnd className="mx-auto mb-3 h-10 w-10 text-gray-400" />
            <p className="font-bold">Belum ada foto gallery.</p>
            <p className="mt-1 text-sm">Tambahkan foto untuk mulai mengisi slider.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-soft">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100 text-left text-sm">
                <thead className="bg-gray-50 text-xs font-extrabold uppercase tracking-wider text-gray-500"><tr>
                  <th className="px-5 py-4">Foto</th><th className="px-5 py-4">Alt ID / EN</th><th className="px-5 py-4">Urutan</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Aksi</th>
                </tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-4"><div className="flex items-center gap-3"><img src={resolveAssetUrl(item.image_url)} alt={item.alt_id || item.alt_en || ''} className="h-14 w-20 rounded-lg border border-gray-100 object-cover" /><span className="max-w-xs truncate text-xs text-gray-500">{item.image_url}</span></div></td>
                      <td className="px-5 py-4 text-xs text-gray-600"><div>{item.alt_id || '—'}</div><div className="mt-1 text-gray-400">{item.alt_en || '—'}</div></td>
                      <td className="px-5 py-4 font-mono text-gray-700">{item.sort_order}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-[11px] font-bold ${item.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'}`}>{item.is_active ? 'Tampil' : 'Disembunyikan'}</span></td>
                      <td className="space-x-2 whitespace-nowrap px-5 py-4 text-right">
                        <button type="button" onClick={() => openEdit(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-100"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                        <button type="button" onClick={() => deleteItem(item)} aria-label="Hapus foto" className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/60 p-4 backdrop-blur-sm">
          <form onSubmit={saveItem} className="my-8 w-full max-w-2xl space-y-5 rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-lg font-extrabold text-gray-900">{editingId ? 'Edit Foto Gallery' : 'Tambah Foto Gallery'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200" aria-label="Tutup"><X className="h-4 w-4" /></button>
            </div>
            <label className="block text-xs font-bold text-gray-700">
              URL gambar (opsional jika upload file)
              <input value={form.image_url} onChange={(event) => setForm({ ...form, image_url: event.target.value })} className="input-corporate mt-1.5" placeholder="https://..." />
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-300 p-4 text-sm font-semibold text-gray-600 hover:border-brand-400 hover:bg-brand-50/40">
              <ImagePlus className="h-5 w-5 text-brand-600" /><span>{imageFile ? imageFile.name : 'Pilih gambar (JPG, PNG, WEBP, GIF; maks. 5 MB)'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
            </label>
            {editingId && !imageFile && form.image_url && <img src={resolveAssetUrl(form.image_url)} alt="Pratinjau foto" className="h-40 w-full rounded-xl bg-gray-50 object-cover" />}
            <div className="flex gap-2 border-b border-gray-100">
              {[
                ['id', 'Bahasa Indonesia (ID)'],
                ['en', 'English (EN)']
              ].map(([locale, label]) => (
                <button key={locale} type="button" onClick={() => setItemLocale(locale)} className={`border-b-2 px-3 py-2 text-xs font-bold ${itemLocale === locale ? 'border-[#227fc0] text-[#1b5ca2]' : 'border-transparent text-gray-500'}`}>
                  {label}
                </button>
              ))}
            </div>
            <label className="block text-xs font-bold text-gray-700">
              Alt text ({itemLocale.toUpperCase()})
              <input value={form[`alt_${itemLocale}`] || ''} onChange={(event) => setForm({ ...form, [`alt_${itemLocale}`]: event.target.value })} className="input-corporate mt-1.5" maxLength={255} />
            </label>
            <div className="grid items-center gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold text-gray-700">Urutan tampil<input type="number" value={form.sort_order} onChange={(event) => setForm({ ...form, sort_order: event.target.value })} className="input-corporate mt-1.5" /></label>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700"><input type="checkbox" checked={Boolean(form.is_active)} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />Tampilkan foto</label>
            </div>
            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline-dark px-5 py-2.5 text-sm">Batal</button>
              <button type="submit" disabled={savingItem} className="btn-primary px-6 py-2.5 text-sm"><Save className="h-4 w-4" /><span>{savingItem ? 'Menyimpan...' : 'Simpan Foto'}</span></button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminGalleryPage;

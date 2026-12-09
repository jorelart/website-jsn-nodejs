import React, { useEffect, useState } from 'react';
import { Handshake, ImagePlus, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { partnersApi, resolveAssetUrl } from '../../services/api';
import { confirmDelete, notifyCmsChange } from '../../utils/cmsAlerts';

const EMPTY_FORM = {
  name: '',
  type: 'partner',
  logo_url: '',
  sort_order: 0,
  is_active: true
};

const TYPE_LABELS = {
  partner: 'Partner',
  content: 'Content Provider',
  client: 'Client'
};

const AdminPartnersPage = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [logoFile, setLogoFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadPartners = async () => {
    setLoading(true);
    try {
      const response = await partnersApi.getAll(true);
      setPartners(response.data.data || []);
    } catch (error) {
      notifyCmsChange('error', error.response?.data?.message || 'Gagal memuat partner.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPartners();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: partners.length + 1 });
    setLogoFile(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name || '',
      type: item.type || 'partner',
      logo_url: item.logo_url || '',
      sort_order: item.sort_order ?? 0,
      is_active: Boolean(item.is_active)
    });
    setLogoFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!logoFile && !form.logo_url.trim()) {
      notifyCmsChange('warning', 'Pilih file logo atau masukkan URL logo.');
      return;
    }

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append('name', form.name.trim());
      payload.append('type', form.type);
      payload.append('logo_url', form.logo_url.trim());
      payload.append('sort_order', String(form.sort_order));
      payload.append('is_active', form.is_active ? '1' : '0');
      if (logoFile) payload.append('logo', logoFile);

      if (editingId) await partnersApi.update(editingId, payload);
      else await partnersApi.create(payload);

      setModalOpen(false);
      await loadPartners();
      notifyCmsChange('success', editingId ? 'Partner berhasil diperbarui.' : 'Partner berhasil ditambahkan.');
    } catch (error) {
      notifyCmsChange('error', error.response?.data?.message || 'Gagal menyimpan partner.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!(await confirmDelete('logo partner', `Logo "${item.name}" akan dihapus permanen.`))) return;
    try {
      await partnersApi.remove(item.id);
      await loadPartners();
      notifyCmsChange('success', 'Logo partner berhasil dihapus.');
    } catch (error) {
      notifyCmsChange('error', error.response?.data?.message || 'Gagal menghapus logo partner.');
    }
  };

  const previewUrl = logoFile
    ? URL.createObjectURL(logoFile)
    : form.logo_url
    ? resolveAssetUrl(form.logo_url)
    : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Partners &amp; Logo Carousel</h2>
          <p className="text-sm text-gray-500">
            Kelola logo partner, content provider, dan client yang tampil pada carousel situs.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary self-start">
          <Plus className="h-4 w-4" />
          <span>Tambah Logo</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
        </div>
      ) : partners.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center text-gray-500">
          <Handshake className="mx-auto mb-3 h-10 w-10 text-gray-400" />
          <p className="font-bold">Belum ada logo partner.</p>
          <p className="mt-1 text-sm">Tambahkan logo untuk mulai menampilkan carousel.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-sm">
              <thead className="bg-gray-50 text-xs font-extrabold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-6 py-4">Logo / Nama</th>
                  <th className="px-6 py-4">Tipe</th>
                  <th className="px-6 py-4">Urutan</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {partners.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/70">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-20 items-center justify-center rounded-lg border border-gray-100 bg-white p-2">
                          <img src={resolveAssetUrl(item.logo_url)} alt={item.name} className="max-h-full max-w-full object-contain" />
                        </div>
                        <span className="font-bold text-gray-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{TYPE_LABELS[item.type] || item.type}</td>
                    <td className="px-6 py-4 font-mono text-gray-700">{item.sort_order}</td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${item.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'}`}>
                        {item.is_active ? 'Tampil' : 'Disembunyikan'}
                      </span>
                    </td>
                    <td className="space-x-2 whitespace-nowrap px-6 py-4 text-right">
                      <button type="button" onClick={() => openEdit(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-100">
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(item)} aria-label={`Hapus ${item.name}`} className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/60 p-4 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="my-8 w-full max-w-xl space-y-5 rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-lg font-extrabold text-gray-900">{editingId ? 'Edit Logo' : 'Tambah Logo'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200" aria-label="Tutup">
                <X className="h-4 w-4" />
              </button>
            </div>

            <label className="block text-xs font-bold text-gray-700">
              Nama
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="input-corporate mt-1.5" required maxLength={180} />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold text-gray-700">
                Tipe
                <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} className="input-corporate mt-1.5">
                  <option value="partner">Partner</option>
                  <option value="content">Content</option>
                  <option value="client">Client</option>
                </select>
              </label>
              <label className="block text-xs font-bold text-gray-700">
                Urutan tampil
                <input type="number" value={form.sort_order} onChange={(event) => setForm({ ...form, sort_order: event.target.value })} className="input-corporate mt-1.5" />
              </label>
            </div>

            <label className="block text-xs font-bold text-gray-700">
              URL logo (opsional jika upload file)
              <input value={form.logo_url} onChange={(event) => setForm({ ...form, logo_url: event.target.value })} className="input-corporate mt-1.5" placeholder="https://..." />
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-300 p-4 text-sm font-semibold text-gray-600 hover:border-brand-400 hover:bg-brand-50/40">
              <ImagePlus className="h-5 w-5 text-brand-600" />
              <span>{logoFile ? logoFile.name : 'Pilih file logo (JPG, PNG, WEBP, GIF)'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(event) => setLogoFile(event.target.files?.[0] || null)} />
            </label>

            {previewUrl && (
              <div className="flex h-28 items-center justify-center rounded-xl border border-gray-100 bg-gray-50 p-4">
                <img src={previewUrl} alt="Pratinjau logo" className="h-full max-w-full object-contain" />
              </div>
            )}

            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <input type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
              Tampilkan logo di halaman publik
            </label>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline-dark px-5 py-2.5 text-sm">Batal</button>
              <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5 text-sm">
                <Save className="h-4 w-4" />
                <span>{saving ? 'Menyimpan...' : 'Simpan'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminPartnersPage;

import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import { servicesApi } from '../../services/api';
import { DynamicIcon, AVAILABLE_ICONS } from '../../utils/iconMap';
import { confirmDelete, notifyCmsChange } from '../../utils/cmsAlerts';

const EMPTY_PILLAR = {
  title: '',
  icon: 'Building2',
  short_description: '',
  full_description: '',
  featuresText: '',
  sort_order: 1,
  is_active: true
};

const AdminServicesPage = () => {
  const [pillars, setPillars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PILLAR);
  const [saving, setSaving] = useState(false);

  const loadPillars = async () => {
    setLoading(true);
    try {
      const res = await servicesApi.getAll(true);
      setPillars(res.data.data || []);
    } catch (err) {
      console.error('Load pillars error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPillars();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PILLAR, sort_order: pillars.length + 1 });
    setModalOpen(true);
  };

  const openEditModal = (pillar) => {
    setEditingId(pillar.id);
    setForm({
      title: pillar.title,
      icon: pillar.icon || 'Building2',
      short_description: pillar.short_description || '',
      full_description: pillar.full_description || '',
      featuresText: Array.isArray(pillar.features) ? pillar.features.join('\n') : '',
      sort_order: pillar.sort_order || 1,
      is_active: Boolean(pillar.is_active)
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        icon: form.icon,
        short_description: form.short_description,
        full_description: form.full_description,
        features: form.featuresText
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active ? 1 : 0
      };

      if (editingId) {
        await servicesApi.update(editingId, payload);
      } else {
        await servicesApi.create(payload);
      }
      setModalOpen(false);
      await loadPillars();
      notifyCmsChange('success', editingId ? 'Pilar bisnis berhasil diperbarui.' : 'Pilar bisnis berhasil ditambahkan.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menyimpan pilar bisnis.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!(await confirmDelete('pilar bisnis', `Pilar "${title}" akan dihapus permanen.`))) return;
    try {
      await servicesApi.remove(id);
      await loadPillars();
      notifyCmsChange('success', 'Pilar bisnis berhasil dihapus.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menghapus pilar bisnis.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Business Pillars (Layanan)</h2>
          <p className="text-sm text-gray-500">
            Kelola kartu pilar bisnis utama (Enterprise, Commercial, Media, atau layanan baru).
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="btn-primary self-start">
          <Plus className="h-4 w-4" />
          <span>Tambah Pilar Bisnis</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {pillars.map((pillar) => (
            <div
              key={pillar.id}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-brand">
                    <DynamicIcon name={pillar.icon} className="h-6 w-6" />
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      pillar.is_active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {pillar.is_active ? `Active (#${pillar.sort_order})` : 'Hidden'}
                  </span>
                </div>

                <h3 className="mt-4 text-xl font-extrabold text-gray-900">{pillar.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-gray-600 line-clamp-3">
                  {pillar.short_description}
                </p>

                {Array.isArray(pillar.features) && pillar.features.length > 0 && (
                  <p className="mt-3 text-xs font-semibold text-[#1b5ca2]">
                    {pillar.features.length} highlight fitur terdaftar
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(pillar)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(pillar.id, pillar.title)}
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

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3 className="text-lg font-extrabold text-gray-900">
                {editingId ? 'Edit Pilar Bisnis' : 'Tambah Pilar Bisnis Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full bg-gray-100 p-1.5 text-gray-500 hover:text-gray-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Nama Pilar Bisnis *
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Contoh: Enterprise"
                    className="input-corporate"
                    required
                  />
                </div>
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

              {/* Icon Picker */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2">Pilih Ikon</label>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_ICONS.map((iconName) => (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setForm({ ...form, icon: iconName })}
                      className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        form.icon === iconName
                          ? 'border-[#227fc0] bg-brand-50 text-[#1b5ca2]'
                          : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <DynamicIcon name={iconName} className="h-4 w-4" />
                      <span>{iconName}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Deskripsi Singkat (Kartu Landing Page) *
                </label>
                <textarea
                  rows={2}
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="input-corporate"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Deskripsi Detail (Modal Learn More)
                </label>
                <textarea
                  rows={3}
                  value={form.full_description}
                  onChange={(e) => setForm({ ...form, full_description: e.target.value })}
                  className="input-corporate"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Daftar Fitur Utama (Satu fitur per baris)
                </label>
                <textarea
                  rows={4}
                  value={form.featuresText}
                  onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                  placeholder={'Dedicated Fiber 1:1\nManaged SD-WAN\n24/7 NOC Support'}
                  className="input-corporate"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#1b5ca2]"
                />
                <span>Tampilkan pilar bisnis ini di halaman utama</span>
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
                  <span>{saving ? 'Menyimpan...' : 'Simpan Pilar'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminServicesPage;

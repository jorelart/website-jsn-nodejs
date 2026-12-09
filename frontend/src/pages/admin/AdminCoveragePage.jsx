import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, MapPin, X, Save } from 'lucide-react';
import { coverageApi } from '../../services/api';
import { confirmDelete, notifyCmsChange } from '../../utils/cmsAlerts';

const PROVINCE_SUGGESTIONS = [
  'Aceh',
  'Sumatera Utara',
  'Sumatera Barat',
  'Riau',
  'Kepulauan Riau',
  'Jambi',
  'Sumatera Selatan',
  'Kepulauan Bangka Belitung',
  'Bengkulu',
  'Lampung',
  'Banten',
  'Jakarta Raya',
  'Jawa Barat',
  'Jawa Tengah',
  'Yogyakarta',
  'Jawa Timur',
  'Bali',
  'Nusa Tenggara Barat',
  'Nusa Tenggara Timur',
  'Kalimantan Barat',
  'Kalimantan Tengah',
  'Kalimantan Selatan',
  'Kalimantan Timur',
  'Kalimantan Utara',
  'Sulawesi Utara',
  'Gorontalo',
  'Sulawesi Tengah',
  'Sulawesi Barat',
  'Sulawesi Selatan',
  'Sulawesi Tenggara',
  'Maluku',
  'Maluku Utara',
  'Papua Barat',
  'Papua'
];

const EMPTY_POINT = {
  city_name: '',
  province: 'Jakarta Raya',
  latitude: '-6.2088',
  longitude: '106.8456',
  homepasses: '150,000+',
  backbone_capacity: '400 Gbps DWDM',
  status: 'Active',
  description: ''
};

const STATUS_BADGE = {
  Active: 'bg-emerald-100 text-emerald-800',
  Expanding: 'bg-brand-100 text-[#1b5ca2]',
  Planned: 'bg-indigo-100 text-indigo-800'
};

const AdminCoveragePage = () => {
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_POINT);
  const [saving, setSaving] = useState(false);

  const loadPoints = async () => {
    setLoading(true);
    try {
      const res = await coverageApi.getAll();
      setPoints(res.data.data || []);
    } catch (err) {
      console.error('Load coverage points error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPoints();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_POINT);
    setModalOpen(true);
  };

  const openEditModal = (pt) => {
    setEditingId(pt.id);
    setForm({
      city_name: pt.city_name || '',
      province: pt.province || 'Jakarta Raya',
      latitude: String(pt.latitude ?? ''),
      longitude: String(pt.longitude ?? ''),
      homepasses: pt.homepasses || '',
      backbone_capacity: pt.backbone_capacity || '400 Gbps DWDM',
      status: pt.status || 'Active',
      description: pt.description || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude)
      };

      if (editingId) {
        await coverageApi.update(editingId, payload);
      } else {
        await coverageApi.create(payload);
      }
      setModalOpen(false);
      await loadPoints();
      notifyCmsChange('success', editingId ? 'Titik cakupan berhasil diperbarui.' : 'Titik cakupan berhasil ditambahkan.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menyimpan titik koordinat cakupan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, city) => {
    if (!(await confirmDelete('titik cakupan', `Titik kota "${city}" akan dihapus dari peta.`))) return;
    try {
      await coverageApi.remove(id);
      await loadPoints();
      notifyCmsChange('success', 'Titik cakupan berhasil dihapus.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menghapus titik cakupan.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Coverage Area &amp; POP Coordinates
          </h2>
          <p className="text-sm text-gray-500">
            Kelola titik koordinat kota / Point of Presence (POP) yang dirender secara dinamis pada Peta Indonesia (amCharts 5).
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="btn-primary self-start">
          <Plus className="h-4 w-4" />
          <span>Tambah Titik Kota / POP</span>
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
                  <th className="px-6 py-4">Kota &amp; Provinsi</th>
                  <th className="px-6 py-4">Koordinat (Lat, Lng)</th>
                  <th className="px-6 py-4">Homepasses</th>
                  <th className="px-6 py-4">Kapasitas Backbone</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {points.map((pt) => (
                  <tr key={pt.id} className="hover:bg-gray-50/70">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-[#1b5ca2]">
                          <MapPin className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-extrabold text-gray-900">{pt.city_name}</p>
                          <p className="text-xs text-gray-500">{pt.province}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-600 whitespace-nowrap">
                      {Number(pt.latitude).toFixed(4)}, {Number(pt.longitude).toFixed(4)}
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900 whitespace-nowrap">
                      {pt.homepasses}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-gray-600">
                      {pt.backbone_capacity || '400 Gbps DWDM'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          STATUS_BADGE[pt.status] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {pt.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(pt)}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(pt.id, pt.city_name)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Add / Edit Coverage Coordinate */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3 className="text-lg font-extrabold text-gray-900">
                {editingId ? 'Edit Titik Kota / POP' : 'Tambah Titik Kota / POP Baru'}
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Nama Kota / POP *
                  </label>
                  <input
                    type="text"
                    value={form.city_name}
                    onChange={(e) => setForm({ ...form, city_name: e.target.value })}
                    placeholder="Contoh: Batam"
                    className="input-corporate"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Provinsi (Highlight Peta) *
                  </label>
                  <input
                    type="text"
                    list="indonesia-provinces"
                    value={form.province}
                    onChange={(e) => setForm({ ...form, province: e.target.value })}
                    placeholder="Pilih atau ketik provinsi..."
                    className="input-corporate"
                    required
                  />
                  <datalist id="indonesia-provinces">
                    {PROVINCE_SUGGESTIONS.map((prov) => (
                      <option key={prov} value={prov} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Latitude (Desimal, misal: -6.2088) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                    className="input-corporate font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Longitude (Desimal, misal: 106.8456) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                    className="input-corporate font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Jumlah Homepass *
                  </label>
                  <input
                    type="text"
                    value={form.homepasses}
                    onChange={(e) => setForm({ ...form, homepasses: e.target.value })}
                    placeholder="250,000+"
                    className="input-corporate"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Kapasitas Backbone
                  </label>
                  <input
                    type="text"
                    value={form.backbone_capacity}
                    onChange={(e) => setForm({ ...form, backbone_capacity: e.target.value })}
                    placeholder="400 Gbps DWDM"
                    className="input-corporate"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Status Jaringan
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="input-corporate"
                  >
                    <option value="Active">Active</option>
                    <option value="Expanding">Expanding</option>
                    <option value="Planned">Planned</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Deskripsi Regional / Cakupan Area
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Keterangan koridor industri, kabel laut, atau layanan metro..."
                  className="input-corporate"
                />
              </div>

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
                  <span>{saving ? 'Menyimpan...' : 'Simpan Titik POP'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCoveragePage;

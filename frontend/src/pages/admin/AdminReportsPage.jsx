import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, FileText, Upload, ExternalLink, X, Save } from 'lucide-react';
import { reportsApi, resolveAssetUrl } from '../../services/api';
import { confirmDelete, notifyCmsChange } from '../../utils/cmsAlerts';

const REPORT_CATEGORIES = [
  'Annual Report',
  'Financial Statement',
  'Sustainability Report',
  'Public Expose',
  'Announcement'
];

const EMPTY_REPORT = {
  title: '',
  category: 'Annual Report',
  year: new Date().getFullYear().toString(),
  description: '',
  published_date: new Date().toISOString().split('T')[0],
  is_active: true
};

const AdminReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_REPORT);
  const [pdfFile, setPdfFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await reportsApi.getAll(true);
      setReports(res.data.data || []);
    } catch (err) {
      console.error('Load reports error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_REPORT);
    setPdfFile(null);
    setModalOpen(true);
  };

  const openEditModal = (rep) => {
    setEditingId(rep.id);
    setForm({
      title: rep.title,
      category: rep.category || 'Annual Report',
      year: rep.year || '2026',
      description: rep.description || '',
      published_date: rep.published_date || new Date().toISOString().split('T')[0],
      is_active: Boolean(rep.is_active)
    });
    setPdfFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingId && !pdfFile) {
      notifyCmsChange('warning', 'Silakan pilih file dokumen PDF yang akan diunggah.');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('category', form.category);
      formData.append('year', form.year);
      formData.append('description', form.description);
      formData.append('published_date', form.published_date);
      formData.append('is_active', form.is_active ? '1' : '0');
      if (pdfFile) {
        formData.append('file', pdfFile);
      }

      if (editingId) {
        await reportsApi.update(editingId, formData);
      } else {
        await reportsApi.create(formData);
      }

      setModalOpen(false);
      await loadReports();
      notifyCmsChange('success', editingId ? 'Dokumen laporan berhasil diperbarui.' : 'Dokumen laporan berhasil ditambahkan.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menyimpan dokumen laporan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!(await confirmDelete('dokumen laporan', `Dokumen "${title}" akan dihapus permanen.`))) return;
    try {
      await reportsApi.remove(id);
      await loadReports();
      notifyCmsChange('success', 'Dokumen laporan berhasil dihapus.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menghapus dokumen.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Corporate Reports (PDF)</h2>
          <p className="text-sm text-gray-500">
            Unggah dan kelola dokumen Annual Report, Laporan Keuangan, serta Sustainability Report.
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="btn-primary self-start">
          <Plus className="h-4 w-4" />
          <span>Upload Laporan PDF</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-[#1b5ca2]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-extrabold text-gray-700">
                    FY {rep.year}
                  </span>
                </div>

                <span className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-[#227fc0]">
                  {rep.category}
                </span>
                <h3 className="mt-1 text-base font-extrabold text-gray-900">{rep.title}</h3>
                {rep.description && (
                  <p className="mt-2 text-xs text-gray-600 line-clamp-2">{rep.description}</p>
                )}
                <p className="mt-3 text-xs font-medium text-gray-400">
                  Ukuran: {rep.file_size} • Rilis: {rep.published_date}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                <a
                  href={resolveAssetUrl(rep.file_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#1b5ca2] hover:underline"
                >
                  <span>Lihat PDF</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(rep)}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
                  >
                    <Pencil className="h-3.5 w-3.5 inline mr-1" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(rep.id, rep.title)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3 className="text-lg font-extrabold text-gray-900">
                {editingId ? 'Edit Dokumen Laporan' : 'Upload Dokumen Laporan PDF'}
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
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Judul Dokumen *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Contoh: Annual Report 2026"
                  className="input-corporate"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-corporate"
                  >
                    {REPORT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Tahun Buku *</label>
                  <input
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2026"
                    className="input-corporate"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Tanggal Rilis</label>
                <input
                  type="date"
                  value={form.published_date}
                  onChange={(e) => setForm({ ...form, published_date: e.target.value })}
                  className="input-corporate"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-corporate"
                />
              </div>

              <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/40 p-4">
                <label className="flex flex-col items-center justify-center gap-2 cursor-pointer text-center">
                  <Upload className="h-6 w-6 text-[#227fc0]" />
                  <span className="text-xs font-bold text-gray-800">
                    {pdfFile
                      ? `File terpilih: ${pdfFile.name}`
                      : editingId
                      ? 'Klik untuk mengganti file PDF (opsional)'
                      : 'Klik untuk memilih dokumen PDF (Maks. 20 MB) *'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#1b5ca2]"
                />
                <span>Tampilkan dokumen untuk diunduh publik</span>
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
                  <span>{saving ? 'Mengunggah...' : 'Simpan Dokumen'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;

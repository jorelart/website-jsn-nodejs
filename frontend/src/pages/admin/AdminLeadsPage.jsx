import React, { useState, useEffect, useMemo } from 'react';
import { Eye, Trash2, X, Mail, Phone, Building2 } from 'lucide-react';
import { leadsApi } from '../../services/api';
import { confirmDelete, notifyCmsChange } from '../../utils/cmsAlerts';

const STATUS_OPTIONS = ['New', 'Contacted', 'Qualified', 'Closed'];

const STATUS_BADGE = {
  New: 'bg-brand-100 text-[#1b5ca2]',
  Contacted: 'bg-indigo-100 text-indigo-800',
  Qualified: 'bg-emerald-100 text-emerald-800',
  Closed: 'bg-gray-100 text-gray-600'
};

const AdminLeadsPage = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedLead, setSelectedLead] = useState(null);

  const loadLeads = async () => {
    setLoading(true);
    try {
      const res = await leadsApi.getAll();
      setLeads(res.data.data || []);
    } catch (err) {
      console.error('Load leads error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const filteredLeads = useMemo(() => {
    if (filterStatus === 'All') return leads;
    return leads.filter((l) => l.status === filterStatus);
  }, [leads, filterStatus]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await leadsApi.updateStatus(id, newStatus);
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));
      if (selectedLead?.id === id) {
        setSelectedLead((prev) => ({ ...prev, status: newStatus }));
      }
      notifyCmsChange('success', 'Status pengajuan berhasil diperbarui.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal memperbarui status.');
    }
  };

  const handleDelete = async (id, company) => {
    if (!(await confirmDelete('pengajuan', `Data pengajuan dari "${company}" akan dihapus permanen.`))) return;
    try {
      await leadsApi.remove(id);
      if (selectedLead?.id === id) setSelectedLead(null);
      await loadLeads();
      notifyCmsChange('success', 'Data pengajuan berhasil dihapus.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menghapus data.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Leads &amp; Form Submissions</h2>
          <p className="text-sm text-gray-500">
            Daftar permohonan layanan dan kemitraan yang dikirim dari Multi-Step Form halaman publik.
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {['All', ...STATUS_OPTIONS].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                filterStatus === st
                  ? 'bg-brand-gradient text-white shadow-brand'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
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
                  <th className="px-6 py-4">Perusahaan</th>
                  <th className="px-6 py-4">PIC &amp; Kontak</th>
                  <th className="px-6 py-4">Pilar &amp; Kapasitas</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Waktu Masuk</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-xs text-gray-400">
                      Tidak ada data pengajuan pada filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-gray-50/70">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{lead.company_name}</p>
                        <p className="text-xs text-gray-500">
                          {lead.submission_type} • {lead.industry || '-'}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-800">{lead.pic_name}</p>
                        <p className="text-xs text-gray-500">{lead.pic_email}</p>
                        <p className="text-xs text-gray-500">{lead.pic_phone}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-[#1b5ca2]">
                          {lead.interested_pillar}
                        </span>
                        {lead.estimated_bandwidth && (
                          <p className="mt-1 text-xs text-gray-500">{lead.estimated_bandwidth}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                          className={`rounded-full px-3 py-1 text-xs font-bold border-0 cursor-pointer focus:ring-2 focus:ring-[#227fc0] ${
                            STATUS_BADGE[lead.status] || 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                        {lead.created_at}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedLead(lead)}
                          className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Detail</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(lead.id, lead.company_name)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#227fc0]">
                  {selectedLead.submission_type}
                </span>
                <h3 className="text-xl font-extrabold text-gray-900 mt-0.5">
                  {selectedLead.company_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="rounded-full bg-gray-100 p-1.5 text-gray-500 hover:text-gray-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs sm:text-sm">
              <div className="rounded-xl bg-gray-50 p-4 space-y-1.5">
                <p className="font-extrabold text-gray-900 flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-[#227fc0]" /> Profil Perusahaan
                </p>
                <p className="text-gray-600">Industri: {selectedLead.industry || '-'}</p>
                <p className="text-gray-600">Skala: {selectedLead.company_size || '-'}</p>
                <p className="text-gray-600">Alamat: {selectedLead.company_address || '-'}</p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4 space-y-1.5">
                <p className="font-extrabold text-gray-900">Kontak PIC</p>
                <p className="text-gray-800 font-semibold">
                  {selectedLead.pic_name} {selectedLead.pic_role ? `(${selectedLead.pic_role})` : ''}
                </p>
                <p className="text-gray-600 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#227fc0]" />
                  <a href={`mailto:${selectedLead.pic_email}`} className="underline">
                    {selectedLead.pic_email}
                  </a>
                </p>
                <p className="text-gray-600 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#227fc0]" />
                  <a href={`tel:${selectedLead.pic_phone}`} className="underline">
                    {selectedLead.pic_phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 p-4 text-xs sm:text-sm space-y-2">
              <p>
                <span className="font-bold text-gray-700">Pilar Layanan Diminati: </span>
                <span className="font-extrabold text-[#1b5ca2]">
                  {selectedLead.interested_pillar}
                </span>
              </p>
              <p>
                <span className="font-bold text-gray-700">Estimasi Kapasitas: </span>
                <span>{selectedLead.estimated_bandwidth || '-'}</span>
              </p>
              <div>
                <span className="font-bold text-gray-700 block mb-1">Catatan Kebutuhan:</span>
                <p className="text-gray-600 whitespace-pre-line">
                  {selectedLead.notes || 'Tidak ada catatan tambahan.'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-600">Status Prospek:</span>
                <select
                  value={selectedLead.status}
                  onChange={(e) => handleStatusChange(selectedLead.id, e.target.value)}
                  className="rounded-full border border-gray-200 px-3 py-1 text-xs font-bold"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="btn-primary px-6 py-2 text-xs"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLeadsPage;

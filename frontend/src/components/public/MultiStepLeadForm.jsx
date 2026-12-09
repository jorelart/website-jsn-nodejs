import React, { useState, useEffect } from 'react';
import {
  Building2,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Send,
  X,
  Sparkles
} from 'lucide-react';
import { leadsApi } from '../../services/api';

const INITIAL_FORM = {
  submission_type: 'Service Registration',
  company_name: '',
  industry: '',
  company_size: '50-200 Employees',
  company_address: '',
  pic_name: '',
  pic_role: '',
  pic_email: '',
  pic_phone: '',
  interested_pillar: 'Enterprise',
  estimated_bandwidth: '100 Mbps - 500 Mbps',
  notes: ''
};

const MultiStepLeadForm = ({
  services = [],
  defaultPillar = '',
  isModal = false,
  onCloseModal
}) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    if (defaultPillar) {
      setForm((prev) => ({ ...prev, interested_pillar: defaultPillar }));
    }
  }, [defaultPillar]);

  const pillarOptions =
    services.length > 0
      ? services.map((s) => s.title)
      : ['Enterprise', 'Commercial', 'Media'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!form.company_name.trim()) {
        setError('Nama perusahaan / institusi wajib diisi.');
        return;
      }
      if (!form.industry.trim()) {
        setError('Sektor industri perusahaan wajib diisi.');
        return;
      }
    }
    setError('');
    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setError('');
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.pic_name.trim() || !form.pic_email.trim() || !form.pic_phone.trim()) {
      setError('Nama lengkap PIC, email korporat, dan nomor telepon wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await leadsApi.submit(form);
      setSubmittedData(res.data);
      setStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Terjadi kendala saat mengirim formulir. Silakan coba kembali.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setSubmittedData(null);
    setStep(1);
    setError('');
  };

  const formCard = (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-10 shadow-soft relative">
      {isModal && onCloseModal && (
        <button
          type="button"
          onClick={onCloseModal}
          className="absolute right-5 top-5 rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200 hover:text-gray-900"
        >
          <X className="h-5 w-5" />
        </button>
      )}

      {/* Step Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between max-w-md mx-auto">
          {[
            { num: 1, label: 'Company Info', icon: Building2 },
            { num: 2, label: 'Participant & Profile', icon: UserCheck },
            { num: 3, label: 'Completed', icon: CheckCircle2 }
          ].map((item, idx) => {
            const Icon = item.icon;
            const active = step >= item.num;
            return (
              <React.Fragment key={item.num}>
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold transition-all ${
                      active
                        ? 'bg-brand-gradient text-white shadow-brand'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs font-bold ${
                      active ? 'text-[#1b5ca2]' : 'text-gray-400'
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                {idx < 2 && (
                  <div
                    className={`h-1 flex-1 mx-2 sm:mx-4 rounded-full transition-all ${
                      step > item.num ? 'bg-brand-gradient' : 'bg-gray-100'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* STEP 1: COMPANY INFO */}
      {step === 1 && (
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Kategori Permohonan
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {['Service Registration', 'Partnership', 'General Inquiry'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, submission_type: type }))}
                  className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-bold text-left transition-all ${
                    form.submission_type === type
                      ? 'border-[#227fc0] bg-brand-50 text-[#1b5ca2] ring-2 ring-[#227fc0]/20'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Nama Perusahaan / Institusi <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="company_name"
                value={form.company_name}
                onChange={handleChange}
                placeholder="Contoh: PT Nusantara Logistik Terpadu"
                className="input-corporate"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Sektor Industri <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="industry"
                value={form.industry}
                onChange={handleChange}
                placeholder="Contoh: Perbankan, Manufaktur, Perhotelan"
                className="input-corporate"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Skala Perusahaan
              </label>
              <select
                name="company_size"
                value={form.company_size}
                onChange={handleChange}
                className="input-corporate"
              >
                <option value="1-50 Employees">1 - 50 Karyawan (SME)</option>
                <option value="50-200 Employees">50 - 200 Karyawan (Commercial)</option>
                <option value="200-500 Employees">200 - 500 Karyawan (Mid-Enterprise)</option>
                <option value="500+ Employees">500+ Karyawan (Large Enterprise)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Pilar Layanan yang Diminati
              </label>
              <select
                name="interested_pillar"
                value={form.interested_pillar}
                onChange={handleChange}
                className="input-corporate"
              >
                {pillarOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Alamat Lokasi Instalasi / Kantor Pusat
            </label>
            <textarea
              name="company_address"
              rows={2}
              value={form.company_address}
              onChange={handleChange}
              placeholder="Alamat lengkap gedung, kawasan industri, atau kota operasional..."
              className="input-corporate"
            />
          </div>

          <div className="flex justify-end pt-3">
            <button type="button" onClick={handleNextStep} className="btn-primary">
              <span>Lanjut ke Profil PIC</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: PARTICIPANT / PIC & REQUIREMENT PROFILE */}
      {step === 2 && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Nama Lengkap PIC <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="pic_name"
                value={form.pic_name}
                onChange={handleChange}
                placeholder="Nama penanggung jawab"
                className="input-corporate"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Jabatan / Divisi
              </label>
              <input
                type="text"
                name="pic_role"
                value={form.pic_role}
                onChange={handleChange}
                placeholder="Contoh: IT Manager / Procurement"
                className="input-corporate"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Email Korporat <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                name="pic_email"
                value={form.pic_email}
                onChange={handleChange}
                placeholder="nama@perusahaan.co.id"
                className="input-corporate"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Nomor Telepon / WhatsApp <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                name="pic_phone"
                value={form.pic_phone}
                onChange={handleChange}
                placeholder="0812xxxxxxxx / +62 21 xxxx"
                className="input-corporate"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Estimasi Kebutuhan Kapasitas / Solusi
            </label>
            <select
              name="estimated_bandwidth"
              value={form.estimated_bandwidth}
              onChange={handleChange}
              className="input-corporate"
            >
              <option value="Up to 100 Mbps">Up to 100 Mbps (Business Broadband)</option>
              <option value="100 Mbps - 500 Mbps">100 Mbps - 500 Mbps Dedicated</option>
              <option value="500 Mbps - 1 Gbps">500 Mbps - 1 Gbps Dedicated Fiber</option>
              <option value="1 Gbps - 10 Gbps+ Metro-E / SD-WAN">
                1 Gbps - 10 Gbps+ Metro-E / Multi-Site SD-WAN
              </option>
              <option value="Custom Strategic Partnership">
                Kemitraan Strategis / Custom Hospitality Media
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Catatan Tambahan / Spesifikasi Teknis
            </label>
            <textarea
              name="notes"
              rows={3}
              value={form.notes}
              onChange={handleChange}
              placeholder="Tuliskan jumlah cabang, kebutuhan SLA khusus, atau jadwal konsultasi..."
              className="input-corporate"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <button
              type="button"
              onClick={handlePrevStep}
              className="btn-outline-dark px-5 py-2.5"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali</span>
            </button>

            <button type="submit" disabled={submitting} className="btn-primary px-7 py-3">
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Mengirim Permohonan...' : 'Kirim Pendaftaran'}</span>
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: SUCCESS CONFIRMATION */}
      {step === 3 && (
        <div className="py-6 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h3 className="text-2xl font-extrabold text-gray-900">
            Permohonan Berhasil Terkirim!
          </h3>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-gray-600">
            {submittedData?.message ||
              'Data perusahaan dan profil kebutuhan Anda telah tersimpan di sistem kami. Tim Enterprise Account Executive kami akan segera menghubungi Anda.'}
          </p>

          <div className="mx-auto max-w-md rounded-2xl bg-brand-50/60 p-4 text-left text-xs space-y-1.5 border border-brand-100">
            <p className="font-bold text-gray-900">Ringkasan Registrasi:</p>
            <p className="text-gray-600">
              Perusahaan: <span className="font-semibold text-gray-900">{form.company_name}</span>
            </p>
            <p className="text-gray-600">
              PIC: <span className="font-semibold text-gray-900">{form.pic_name}</span> ({form.pic_email})
            </p>
            <p className="text-gray-600">
              Pilar Layanan:{' '}
              <span className="font-semibold text-[#1b5ca2]">{form.interested_pillar}</span>
            </p>
          </div>

          <div className="pt-4 flex justify-center gap-3">
            <button type="button" onClick={handleReset} className="btn-outline-dark text-xs">
              Kirim Permohonan Lain
            </button>
            {isModal && onCloseModal && (
              <button type="button" onClick={onCloseModal} className="btn-primary text-xs">
                Selesai &amp; Tutup
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/65 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="my-8 w-full max-w-2xl">{formCard}</div>
      </div>
    );
  }

  return (
    <section id="register" className="bg-white py-20 lg:py-24 border-t border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
          {/* Left Context */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1b5ca2]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Service &amp; Partnership Registration</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Ready to Accelerate Your Corporate Connectivity?
            </h2>
            <p className="text-base leading-relaxed text-gray-600">
              Daftarkan kebutuhan konektivitas dedicated, solusi cloud, atau peluang kemitraan strategis Anda melalui formulir interaktif dua langkah di samping.
            </p>

            <div className="rounded-2xl bg-brand-50/50 p-6 border border-brand-100 space-y-4">
              <h3 className="text-sm font-extrabold text-gray-900">
                Mengapa Bermitra dengan Jaringan Kami?
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-gray-600">
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#227fc0]" />
                  <span>Konsultasi arsitektur jaringan &amp; survei lokasi gratis</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#227fc0]" />
                  <span>Jaminan SLA hingga 99.95% dengan jalur fiber redundan</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#227fc0]" />
                  <span>Dukungan teknis korporasi 24/7 oleh tim NOC tersertifikasi</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Interactive Multi-Step Form */}
          <div className="lg:col-span-7">{formCard}</div>
        </div>
      </div>
    </section>
  );
};

export default MultiStepLeadForm;

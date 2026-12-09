import React, { useState, useEffect } from 'react';
import { Save, Upload } from 'lucide-react';
import { settingsApi, resolveAssetUrl } from '../../services/api';
import { notifyCmsChange } from '../../utils/cmsAlerts';

const AdminSettingsPage = () => {
  const [form, setForm] = useState(null);
  const [heroFile, setHeroFile] = useState(null);
  const [aboutFile, setAboutFile] = useState(null);
  const [identityFiles, setIdentityFiles] = useState({ logo_light: null, logo_dark: null, favicon: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await settingsApi.get();
        setForm(res.data.data);
      } catch (err) {
        console.error('Load settings error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (key !== 'id' && key !== 'updated_at' && val !== null && val !== undefined) {
          formData.append(key, val);
        }
      });
      if (heroFile) {
        formData.append('hero_image', heroFile);
      }
      if (aboutFile) {
        formData.append('about_image', aboutFile);
      }
      Object.entries(identityFiles).forEach(([key, file]) => {
        if (file) formData.append(key, file);
      });

      const res = await settingsApi.update(formData);
      setForm(res.data.data);
      setHeroFile(null);
      setAboutFile(null);
      setIdentityFiles({ logo_light: null, logo_dark: null, favicon: null });
      notifyCmsChange('success', 'Pengaturan situs berhasil disimpan.');
    } catch (err) {
      notifyCmsChange('error', err.response?.data?.message || 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
      </div>
    );
  }

  const aboutPreviewUrl = aboutFile
    ? URL.createObjectURL(aboutFile)
    : form.about_image_url
    ? resolveAssetUrl(form.about_image_url)
    : '';

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Site Settings, KPI Stats &amp; About Card
          </h2>
          <p className="text-sm text-gray-500">
            Atur identitas korporat, kartu statistik utama, kartu showcase About (Full Background + Left Blue Gradient), dan kontak footer.
          </p>
        </div>

        <button type="submit" disabled={saving} className="btn-primary self-start">
          <Save className="h-4 w-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
        </button>
      </div>

      {/* 1. Brand Identity */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft space-y-4">
        <h3 className="text-base font-extrabold text-gray-900 border-b border-gray-100 pb-3">
          1. Identitas Perusahaan
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Nama Perusahaan</label>
            <input
              type="text"
              name="company_name"
              value={form.company_name || ''}
              onChange={handleChange}
              className="input-corporate"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Tagline Korporat</label>
            <input
              type="text"
              name="company_tagline"
              value={form.company_tagline || ''}
              onChange={handleChange}
              className="input-corporate"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
          {[
            { key: 'logo_light', field: 'logo_light_url', label: 'Logo terang (untuk latar gelap)' },
            { key: 'logo_dark', field: 'logo_dark_url', label: 'Logo gelap (untuk latar terang)' },
            { key: 'favicon', field: 'favicon_url', label: 'Favicon PNG' }
          ].map((item) => {
            const file = identityFiles[item.key];
            const preview = file ? URL.createObjectURL(file) : resolveAssetUrl(form[item.field]);
            return (
              <div key={item.key} className="space-y-2 rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                <label className="block text-xs font-bold text-gray-700">{item.label}</label>
                <input
                  type="text"
                  name={item.field}
                  value={form[item.field] || ''}
                  onChange={handleChange}
                  placeholder="URL logo (opsional jika upload)"
                  className="input-corporate py-2 text-xs"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-700 hover:bg-brand-50">
                  <Upload className="h-4 w-4 text-[#227fc0]" />
                  <span>{file ? file.name : 'Upload PNG / gambar'}</span>
                  <input
                    type="file"
                    accept={item.key === 'favicon' ? 'image/png' : 'image/png,image/jpeg,image/webp,image/gif'}
                    className="sr-only"
                    onChange={(event) => setIdentityFiles((previous) => ({ ...previous, [item.key]: event.target.files?.[0] || null }))}
                  />
                </label>
                {preview && (
                  <div className={`flex h-16 items-center justify-center rounded-lg p-2 ${item.key === 'logo_light' ? 'bg-gray-900' : 'bg-white'}`}>
                    <img src={preview} alt={`${item.label} preview`} className="max-h-full max-w-full object-contain" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft space-y-4">
        <h3 className="text-base font-extrabold text-gray-900 border-b border-gray-100 pb-3">
          Metadata, Crawling &amp; Advertising
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block text-xs font-bold text-gray-700">
            Meta title
            <input name="meta_title" value={form.meta_title || ''} onChange={handleChange} className="input-corporate mt-1.5" maxLength={255} placeholder={form.company_name} />
          </label>
          <label className="block text-xs font-bold text-gray-700">
            Meta keywords / tags
            <input name="meta_keywords" value={form.meta_keywords || ''} onChange={handleChange} className="input-corporate mt-1.5" placeholder="telekomunikasi, fiber, connectivity" />
          </label>
        </div>
        <label className="block text-xs font-bold text-gray-700">
          Meta description
          <textarea name="meta_description" value={form.meta_description || ''} onChange={handleChange} rows={3} maxLength={320} className="input-corporate mt-1.5" />
        </label>
        <label className="block text-xs font-bold text-gray-700">
          robots.txt
          <textarea name="robots_txt" value={form.robots_txt ?? 'User-agent: *\nAllow: /'} onChange={handleChange} rows={4} className="input-corporate mt-1.5 font-mono text-xs" placeholder="User-agent: *&#10;Allow: /" />
          <span className="mt-1 block font-normal text-gray-500">Disajikan di /robots.txt. Kosongkan untuk aturan default.</span>
        </label>
        <label className="block text-xs font-bold text-gray-700">
          ads.txt (opsional)
          <textarea name="ads_txt" value={form.ads_txt || ''} onChange={handleChange} rows={3} className="input-corporate mt-1.5 font-mono text-xs" placeholder="google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0" />
          <span className="mt-1 block font-normal text-gray-500">Disajikan di /ads.txt hanya jika konten diisi.</span>
        </label>
      </div>

      {/* 2. Kartu Statistik Ringkas */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft space-y-4">
        <h3 className="text-base font-extrabold text-gray-900 border-b border-gray-100 pb-3">
          2. Kartu Statistik Ringkas (4 KPI Bawah Hero)
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((num) => (
            <div key={num} className="rounded-xl bg-brand-50/50 p-3.5 space-y-2 border border-brand-100">
              <span className="text-[11px] font-extrabold uppercase text-[#1b5ca2]">
                Statistik #{num}
              </span>
              <input
                type="text"
                name={`stat_${num}_value`}
                value={form[`stat_${num}_value`] || ''}
                onChange={handleChange}
                placeholder="Angka (5M+)"
                className="input-corporate py-2 font-bold"
              />
              <input
                type="text"
                name={`stat_${num}_label`}
                value={form[`stat_${num}_label`] || ''}
                onChange={handleChange}
                placeholder="Label keterangan"
                className="input-corporate py-2 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Section About Card (Full Background Image + Left Gradient Shade) */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft space-y-4">
        <h3 className="text-base font-extrabold text-gray-900 border-b border-gray-100 pb-3">
          3. Section About Card (Full Background Image &amp; Left Gradient Shade)
        </h3>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Judul Card About</label>
          <input
            type="text"
            name="about_title"
            value={form.about_title || ''}
            onChange={handleChange}
            className="input-corporate"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">
            Deskripsi About Perusahaan
          </label>
          <textarea
            name="about_summary"
            rows={3}
            value={form.about_summary || ''}
            onChange={handleChange}
            className="input-corporate"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Teks Tombol Card About
            </label>
            <input
              type="text"
              name="about_button_text"
              value={form.about_button_text || ''}
              onChange={handleChange}
              placeholder="Explore Coverage Network"
              className="input-corporate"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Link Tombol Card About (Contoh: /#coverage, /#business)
            </label>
            <input
              type="text"
              name="about_button_link"
              value={form.about_button_link || ''}
              onChange={handleChange}
              placeholder="/#coverage"
              className="input-corporate"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-center pt-2">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Gambar Background Full Card About
            </label>
            <input
              type="text"
              name="about_image_url"
              value={form.about_image_url || ''}
              onChange={handleChange}
              placeholder="https://..."
              className="input-corporate mb-2"
            />
            <label className="inline-flex items-center gap-2 cursor-pointer rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-brand-50 hover:text-[#1b5ca2]">
              <Upload className="h-4 w-4 text-[#227fc0]" />
              <span>{aboutFile ? aboutFile.name : 'Upload Gambar Background About'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setAboutFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          {aboutPreviewUrl && (
            <div className="relative overflow-hidden rounded-2xl border border-gray-200 h-36">
              <img
                src={aboutPreviewUrl}
                alt="About card preview"
                className="h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 flex items-end p-4 text-white"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(16, 56, 100, 0.95) 0%, rgba(27, 92, 162, 0.88) 50%, rgba(34, 127, 192, 0.1) 100%)'
                }}
              >
                <span className="text-xs font-extrabold line-clamp-1">
                  {form.about_title || 'About Left Gradient Shade Preview'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Hero Fallback & CTA Secondary */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft space-y-4">
        <h3 className="text-base font-extrabold text-gray-900 border-b border-gray-100 pb-3">
          4. Label Tombol Sekunder Hero &amp; Fallback
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Label Tombol Sekunder Hero (Modal Contact)
            </label>
            <input
              type="text"
              name="hero_cta_secondary"
              value={form.hero_cta_secondary || ''}
              onChange={handleChange}
              className="input-corporate"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Default Hero Headline (Jika Tabel Hero Slider Kosong)
            </label>
            <input
              type="text"
              name="hero_title"
              value={form.hero_title || ''}
              onChange={handleChange}
              className="input-corporate"
            />
          </div>
        </div>
      </div>

      {/* 5. Footer Contact */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft space-y-4">
        <h3 className="text-base font-extrabold text-gray-900 border-b border-gray-100 pb-3">
          5. Informasi Kantor Pusat &amp; Kontak Footer
        </h3>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Alamat Kantor Pusat</label>
          <textarea
            name="footer_address"
            rows={2}
            value={form.footer_address || ''}
            onChange={handleChange}
            className="input-corporate"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Email Resmi</label>
            <input
              type="email"
              name="footer_email"
              value={form.footer_email || ''}
              onChange={handleChange}
              className="input-corporate"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Telepon Kantor Pusat</label>
            <input
              type="text"
              name="footer_phone"
              value={form.footer_phone || ''}
              onChange={handleChange}
              className="input-corporate"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Teks Hak Cipta</label>
            <input
              type="text"
              name="footer_copyright"
              value={form.footer_copyright || ''}
              onChange={handleChange}
              className="input-corporate"
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default AdminSettingsPage;

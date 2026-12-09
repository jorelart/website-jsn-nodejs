import React, { useState, useMemo } from 'react';
import { FileText, Download, Calendar, FolderOpen } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';

const ReportsSection = ({ reports }) => {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = new Set(reports.map((r) => r.category).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [reports]);

  const filteredReports = useMemo(() => {
    if (activeCategory === 'All') return reports;
    return reports.filter((r) => r.category === activeCategory);
  }, [reports, activeCategory]);

  return (
    <section id="investor" className="bg-white py-20 lg:py-24 border-t border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block rounded-full bg-brand-100 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1b5ca2]">
              Corporate Governance &amp; Disclosures
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Report &amp; Announcement
            </h2>
            <p className="text-base text-gray-600">
              Akses transparan terhadap laporan tahunan, laporan keuangan konsolidasian, dan laporan keberlanjutan resmi perseroan dalam format PDF.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                  activeCategory === cat
                    ? 'bg-brand-gradient text-white shadow-brand'
                    : 'bg-gray-100 text-gray-600 hover:bg-brand-50 hover:text-[#1b5ca2]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Reports Grid */}
        {filteredReports.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-gray-200 p-12 text-center text-gray-500">
            <FolderOpen className="mx-auto h-10 w-10 text-gray-400 mb-3" />
            <p className="font-semibold">Belum ada dokumen pada kategori ini.</p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="card-corporate flex flex-col justify-between p-6 hover:border-brand-300 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-[#1b5ca2] group-hover:bg-brand-gradient group-hover:text-white transition-all">
                      <FileText className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-700">
                      FY {report.year}
                    </span>
                  </div>

                  <div className="mt-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#227fc0]">
                      {report.category}
                    </span>
                    <h3 className="mt-1.5 text-lg font-bold text-gray-900 leading-snug">
                      {report.title}
                    </h3>
                    {report.description && (
                      <p className="mt-2.5 text-sm text-gray-600 line-clamp-3">
                        {report.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs font-medium text-gray-500">
                    {report.published_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#227fc0]" />
                        {report.published_date}
                      </span>
                    )}
                    <span>• PDF ({report.file_size || '2.4 MB'})</span>
                  </div>

                  <a
                    href={resolveAssetUrl(report.file_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-gradient"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ReportsSection;

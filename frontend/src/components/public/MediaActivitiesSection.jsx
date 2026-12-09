import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Newspaper } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const MediaActivitiesSection = ({ articles, onOpenArticle }) => {
  const latestFour = articles.slice(0, 4);

  return (
    <section id="media" className="bg-gray-50 py-20 lg:py-24 border-t border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block rounded-full bg-brand-100 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1b5ca2]">
              Media &amp; Activities
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Latest News &amp; Press Releases
            </h2>
            <p className="text-base text-gray-600">
              Ikuti perkembangan ekspansi infrastruktur jaringan, peluncuran inovasi layanan korporasi, serta inisiatif keberlanjutan terbaru kami.
            </p>
          </div>

          <Link
            to="/news"
            className="btn-outline-dark self-start sm:self-auto text-xs sm:text-sm px-5 py-2.5"
          >
            <span>View All Press Releases</span>
            <ArrowRight className="h-4 w-4 text-[#227fc0]" />
          </Link>
        </div>

        {/* 4-Column Responsive Grid */}
        {latestFour.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center text-gray-500">
            <Newspaper className="mx-auto h-10 w-10 text-gray-400 mb-3" />
            <p className="font-semibold">Belum ada artikel berita yang dipublikasikan.</p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {latestFour.map((article) => {
              const thumb =
                resolveAssetUrl(article.thumbnail_url) ||
                'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80';

              return (
                <article
                  key={article.id}
                  className="card-corporate overflow-hidden flex flex-col justify-between group hover:-translate-y-1 hover:border-brand-300"
                >
                  <div>
                    <div
                      onClick={() => onOpenArticle(article)}
                      className="relative h-48 w-full overflow-hidden bg-gray-200 cursor-pointer"
                    >
                      <img
                        src={thumb}
                        alt={article.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-brand-gradient px-3 py-1 text-[11px] font-extrabold text-white shadow-sm">
                        {article.category}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                        <Calendar className="h-3.5 w-3.5 text-[#227fc0]" />
                        <span>{formatDate(article.published_at)}</span>
                      </div>

                      <h3
                        onClick={() => onOpenArticle(article)}
                        className="mt-2.5 text-base font-bold text-gray-900 leading-snug line-clamp-3 cursor-pointer group-hover:text-[#1b5ca2] transition-colors"
                      >
                        {article.title}
                      </h3>

                      <p className="mt-2.5 text-xs sm:text-sm text-gray-600 line-clamp-3 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-gray-50">
                    <button
                      type="button"
                      onClick={() => onOpenArticle(article)}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-gray-900 hover:text-[#1b5ca2] transition-colors"
                    >
                      <span>Read Release</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <Link
                      to={`/news/${article.slug}`}
                      className="text-[11px] font-semibold text-gray-400 hover:text-[#1b5ca2]"
                    >
                      Full Page
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default MediaActivitiesSection;

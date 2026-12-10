import React, { useState, useMemo, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import Link from '../components/public/LocalizedLink';
import { Calendar, ArrowRight, Newspaper, Search } from 'lucide-react';
import { resolveAssetUrl } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const formatDate = (dateStr, lang) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const NewsListPage = () => {
  const { lang } = useLanguage();
  const { articles = [], loading } = useOutletContext() || {};
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    setSelectedCategory('All');
    setQuery('');
  }, [lang]);

  const categories = useMemo(() => {
    const set = new Set(articles.map((a) => a.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [articles]);

  const filtered = useMemo(() => {
    return articles.filter((art) => {
      const matchCat = selectedCategory === 'All' || art.category === selectedCategory;
      const matchQuery =
        !query.trim() ||
        art.title.toLowerCase().includes(query.toLowerCase()) ||
        art.excerpt.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [articles, selectedCategory, query]);

  return (
    <section className="bg-gray-50 py-14 lg:py-20 min-h-[70vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="rounded-2xl bg-brand-gradient p-8 sm:p-12 text-white shadow-brand relative overflow-hidden">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
          <span className="inline-block rounded-full bg-white/20 backdrop-blur-sm px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
            Corporate Media Room
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight">
            News, Press Releases &amp; Corporate Activities
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-white/90">
            Pusat informasi resmi seputar ekspansi infrastruktur jaringan, inovasi teknologi enterprise, aksi korporasi, dan inisiatif keberlanjutan perusahaan.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-brand-gradient text-white shadow-brand'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-300 hover:text-[#1b5ca2]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari siaran pers..."
              className="input-corporate pl-10 py-2.5"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {loading ? (
          <div className="py-24 flex justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-gray-200 bg-white p-14 text-center text-gray-500">
            <Newspaper className="mx-auto h-10 w-10 text-gray-400 mb-3" />
            <p className="font-bold">Tidak ada berita yang sesuai dengan pencarian Anda.</p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => {
              const thumb =
                resolveAssetUrl(article.thumbnail_url) ||
                'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80';

              return (
                <article
                  key={article.id}
                  className="card-corporate overflow-hidden flex flex-col justify-between group hover:-translate-y-1 hover:border-brand-300"
                >
                  <div>
                    <Link
                      to={`/news/${article.slug}`}
                      className="block relative h-52 w-full overflow-hidden bg-gray-200"
                    >
                      <img
                        src={thumb}
                        alt={article.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-brand-gradient px-3 py-1 text-[11px] font-extrabold text-white shadow-sm">
                        {article.category}
                      </span>
                    </Link>

                    <div className="p-6">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                        <Calendar className="h-3.5 w-3.5 text-[#227fc0]" />
                        <span>{formatDate(article.published_at, lang)}</span>
                      </div>

                      <Link to={`/news/${article.slug}`}>
                        <h2 className="mt-2.5 text-lg font-extrabold text-gray-900 leading-snug line-clamp-2 group-hover:text-[#1b5ca2] transition-colors">
                          {article.title}
                        </h2>
                      </Link>

                      <p className="mt-2.5 text-sm text-gray-600 line-clamp-3 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-gray-50 flex items-center justify-between">
                    <Link
                      to={`/news/${article.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-gray-900 group-hover:text-[#1b5ca2]"
                    >
                      <span>Read Full Release</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <span className="text-[11px] font-medium text-gray-400">
                      {article.author || 'Corporate Comm.'}
                    </span>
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

export default NewsListPage;

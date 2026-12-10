import React, { useState, useEffect } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import Link from '../components/public/LocalizedLink';
import { ArrowLeft, Calendar, User, ArrowRight } from 'lucide-react';
import { articlesApi, resolveAssetUrl } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const ArticleDetailPage = () => {
  const { slug } = useParams();
  const { lang } = useLanguage();
  const { articles = [] } = useOutletContext() || {};
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
  }, [slug]);

  useEffect(() => {
    let isCurrentRequest = true;
    window.scrollTo(0, 0);
    const loadArticle = async () => {
      try {
        const articleRes = await articlesApi.getOne(slug);
        if (isCurrentRequest) setArticle(articleRes.data.data);
      } catch (err) {
        console.error('Load article error:', err);
        if (isCurrentRequest) setArticle(null);
      } finally {
        if (isCurrentRequest) setLoading(false);
      }
    };
    loadArticle();
    return () => { isCurrentRequest = false; };
  }, [slug, lang]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
        <h1 className="text-2xl font-extrabold text-gray-900">Artikel Tidak Ditemukan</h1>
        <p className="mt-2 text-sm text-gray-600">
          Siaran pers atau berita yang Anda cari tidak tersedia atau telah dihapus.
        </p>
        <Link to="/news" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          <span>Lihat Semua Siaran Pers</span>
        </Link>
      </div>
    );
  }

  const thumb =
    resolveAssetUrl(article.thumbnail_url) ||
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80';
  const paragraphs = String(article.content || '')
    .split(/\n+/)
    .filter((p) => p.trim().length > 0);

  const relatedArticles = articles.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <div className="bg-white py-12 sm:py-16">
      <article className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-gray-500">
          <Link to="/" className="hover:text-gray-900">
            Home
          </Link>
          <span>/</span>
          <Link to="/news" className="hover:text-gray-900">
            Media &amp; Press Releases
          </Link>
          <span>/</span>
          <span className="text-[#1b5ca2] truncate max-w-xs">{article.category}</span>
        </div>

        <span className="inline-block rounded-full bg-brand-gradient px-4 py-1 text-xs font-extrabold text-white shadow-sm">
          {article.category}
        </span>

        <h1 className="mt-4 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-gray-900 leading-tight">
          {article.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center gap-5 text-xs sm:text-sm font-semibold text-gray-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#227fc0]" />
            {article.published_at}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4 text-[#227fc0]" />
            {article.author || 'Corporate Communications'}
          </span>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-gray-100 shadow-soft">
          <img src={thumb} alt={article.title} className="w-full max-h-[460px] object-cover" />
        </div>

        <div className="mt-8 rounded-2xl bg-brand-50/70 border border-brand-200/70 p-6 text-sm sm:text-base font-semibold text-gray-800 leading-relaxed">
          {article.excerpt}
        </div>

        <div className="mt-8 space-y-5 text-base leading-relaxed text-gray-700">
          {paragraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-gray-100 flex items-center justify-between">
          <Link
            to="/news"
            className="inline-flex items-center gap-2 text-sm font-extrabold text-gray-800 hover:text-[#1b5ca2]"
          >
            <ArrowLeft className="h-4 w-4 text-[#227fc0]" />
            <span>Back to All Press Releases</span>
          </Link>
        </div>
      </article>

      {/* Related News */}
      {relatedArticles.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-16 pt-14 border-t border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-extrabold text-gray-900">Other Press Releases</h2>
            <Link
              to="/news"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1b5ca2] hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                to={`/news/${rel.slug}`}
                className="card-corporate overflow-hidden group hover:border-brand-300"
              >
                <div className="h-44 overflow-hidden bg-gray-200">
                  <img
                    src={
                      resolveAssetUrl(rel.thumbnail_url) ||
                      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80'
                    }
                    alt={rel.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <span className="text-[11px] font-bold text-[#227fc0]">{rel.category}</span>
                  <h3 className="mt-1 text-sm font-extrabold text-gray-900 line-clamp-2 group-hover:text-[#1b5ca2]">
                    {rel.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ArticleDetailPage;

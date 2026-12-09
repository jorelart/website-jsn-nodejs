import React from 'react';
import { Link } from 'react-router-dom';
import { X, Calendar, User, ExternalLink } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';

const ArticleDetailModal = ({ article, onClose }) => {
  if (!article) return null;

  const thumb =
    resolveAssetUrl(article.thumbnail_url) ||
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80';

  const paragraphs = String(article.content || '')
    .split(/\n+/)
    .filter((p) => p.trim().length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/65 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative my-8 w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Top Cover */}
        <div className="relative h-60 sm:h-72 w-full bg-gray-900">
          <img src={thumb} alt={article.title} className="h-full w-full object-cover opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/85 via-gray-900/25 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-gray-800 shadow hover:bg-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-6 right-6">
            <span className="inline-block rounded-full bg-brand-gradient px-3.5 py-1 text-xs font-extrabold text-white shadow-sm">
              {article.category}
            </span>
            <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white leading-snug">
              {article.title}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-4 pb-5 mb-5 border-b border-gray-100 text-xs font-semibold text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#227fc0]" />
              {article.published_at}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4 text-[#227fc0]" />
              {article.author || 'Corporate Communications'}
            </span>
          </div>

          <div className="space-y-4 text-sm sm:text-base leading-relaxed text-gray-700">
            {paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-6 py-4">
          <Link
            to={`/news/${article.slug}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1b5ca2] hover:text-[#227fc0]"
          >
            <span>Open Dedicated Article Page</span>
            <ExternalLink className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="btn-primary px-5 py-2 text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetailModal;

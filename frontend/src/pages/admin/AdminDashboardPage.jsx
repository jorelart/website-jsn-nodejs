import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Newspaper,
  Inbox,
  FileText,
  Layers,
  ArrowUpRight,
  Sliders,
  GalleryHorizontalEnd,
  MapPin,
  Handshake
} from 'lucide-react';
import { authApi } from '../../services/api';

const AdminDashboardPage = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await authApi.dashboard();
        setSummary(res.data.data);
      } catch (err) {
        console.error('Failed to load dashboard summary:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
      </div>
    );
  }

  const counts = summary?.counts || {
    articles: 0,
    leads: 0,
    newLeads: 0,
    reports: 0,
    pillars: 0,
    heroSlides: 0,
    coveragePoints: 0,
    partners: 0
  };

  const cards = [
    {
      label: 'Hero Slider Items',
      value: counts.heroSlides ?? 0,
      icon: GalleryHorizontalEnd,
      to: '/admin/hero-slides',
      accent: 'bg-brand-100 text-[#1b5ca2]'
    },
    {
      label: 'Coverage POP Cities',
      value: counts.coveragePoints ?? 0,
      icon: MapPin,
      to: '/admin/coverage',
      accent: 'bg-rose-100 text-rose-700'
    },
    {
      label: 'Published & Draft Articles',
      value: counts.articles,
      icon: Newspaper,
      to: '/admin/articles',
      accent: 'bg-indigo-100 text-indigo-700'
    },
    {
      label: 'Incoming Leads & Forms',
      value: counts.leads,
      badge: counts.newLeads > 0 ? `${counts.newLeads} New` : null,
      icon: Inbox,
      to: '/admin/leads',
      accent: 'bg-emerald-100 text-emerald-700'
    },
    {
      label: 'Corporate PDF Reports',
      value: counts.reports,
      icon: FileText,
      to: '/admin/reports',
      accent: 'bg-blue-100 text-blue-700'
    },
    {
      label: 'Active Business Pillars',
      value: counts.pillars,
      icon: Layers,
      to: '/admin/services',
      accent: 'bg-purple-100 text-purple-700'
    },
    {
      label: 'Partner & Client Logos',
      value: counts.partners ?? 0,
      icon: Handshake,
      to: '/admin/partners',
      accent: 'bg-amber-100 text-amber-700'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Executive CMS Overview</h2>
          <p className="text-sm text-gray-500">
            Kelola konten publik, publikasi laporan investor, dan pantau prospek kemitraan masuk.
          </p>
        </div>

        <Link to="/admin/settings" className="btn-primary text-xs px-5 py-2.5 self-start">
          <Sliders className="h-4 w-4" />
          <span>Edit Site Settings &amp; About</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-300 group"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                {card.badge ? (
                  <span className="rounded-full bg-brand-gradient px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                    {card.badge}
                  </span>
                ) : (
                  <ArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-gray-900" />
                )}
              </div>
              <p className="mt-5 text-3xl font-extrabold text-gray-900">{card.value}</p>
              <p className="mt-1 text-xs font-semibold text-gray-500">{card.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Recent Leads & Articles Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Leads */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-extrabold text-gray-900">Recent Leads &amp; Inquiries</h3>
            <Link to="/admin/leads" className="text-xs font-bold text-[#1b5ca2] hover:underline">
              View All
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {(summary?.recentLeads || []).length === 0 ? (
              <p className="py-8 text-center text-xs text-gray-400">Belum ada pendaftaran masuk.</p>
            ) : (
              summary.recentLeads.map((lead) => (
                <div key={lead.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{lead.company_name}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {lead.pic_name} • {lead.interested_pillar}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      lead.status === 'New'
                        ? 'bg-brand-100 text-[#1b5ca2]'
                        : lead.status === 'Qualified'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {lead.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Press Releases */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-extrabold text-gray-900">Latest Media Releases</h3>
            <Link to="/admin/articles" className="text-xs font-bold text-[#1b5ca2] hover:underline">
              Manage Articles
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {(summary?.recentArticles || []).length === 0 ? (
              <p className="py-8 text-center text-xs text-gray-400">Belum ada artikel berita.</p>
            ) : (
              summary.recentArticles.map((art) => (
                <div key={art.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{art.title}</p>
                    <p className="text-xs text-gray-500">
                      {art.category} • {art.published_at}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      art.is_published
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {art.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;

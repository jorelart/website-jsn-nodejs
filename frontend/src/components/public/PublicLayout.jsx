import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import MultiStepLeadForm from './MultiStepLeadForm';
import CookieConsentBanner from './CookieConsentBanner';
import PageLoader, { RouteProgressBar } from './PageLoader';
import {
  settingsApi,
  servicesApi,
  reportsApi,
  articlesApi,
  heroSlidesApi,
  coverageApi
} from '../../services/api';

const PublicLayout = () => {
  const location = useLocation();

  const [settings, setSettings] = useState(null);
  const [services, setServices] = useState([]);
  const [reports, setReports] = useState([]);
  const [articles, setArticles] = useState([]);
  const [heroSlides, setHeroSlides] = useState([]);
  const [coveragePoints, setCoveragePoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [routeLoading, setRouteLoading] = useState(false);

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedLeadPillar, setSelectedLeadPillar] = useState('Enterprise');

  useEffect(() => {
    const fetchPortalData = async () => {
      const minDelay = new Promise((resolve) => setTimeout(resolve, 700));
      try {
        const [settingsRes, servicesRes, reportsRes, articlesRes, slidesRes, coverageRes] =
          await Promise.all([
            settingsApi.get(),
            servicesApi.getAll(false),
            reportsApi.getAll(false),
            articlesApi.getAll({ all: false, limit: 12 }),
            heroSlidesApi.getAll(false),
            coverageApi.getAll()
          ]);

        setSettings(settingsRes.data.data);
        setServices(servicesRes.data.data || []);
        setReports(reportsRes.data.data || []);
        setArticles(articlesRes.data.data || []);
        setHeroSlides(slidesRes.data.data || []);
        setCoveragePoints(coverageRes.data.data || []);
      } catch (err) {
        console.error('Failed to load global public portal data:', err);
      } finally {
        await minDelay;
        setLoading(false);
      }
    };

    fetchPortalData();
  }, []);

  // Top progress bar on every route change
  useEffect(() => {
    if (loading) return undefined;
    setRouteLoading(true);
    const timer = setTimeout(() => setRouteLoading(false), 550);
    return () => clearTimeout(timer);
  }, [location.pathname, loading]);

  // Smooth scroll support for cross-page hash links (e.g. /#business, /#coverage)
  useEffect(() => {
    if (loading) return undefined;
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    return undefined;
  }, [location.pathname, location.hash, loading]);

  const openContactModal = (pillarName = 'Enterprise') => {
    setSelectedLeadPillar(pillarName || 'Enterprise');
    setContactModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <PageLoader loading={loading} companyName={settings?.company_name} />
      <RouteProgressBar active={routeLoading} />

      <Navbar
        settings={settings}
        services={services}
        reports={reports}
        articles={articles}
        onOpenContactModal={() => openContactModal('Enterprise')}
      />

      <main className="flex-1">
        <Outlet
          context={{
            settings,
            services,
            reports,
            articles,
            heroSlides,
            coveragePoints,
            loading,
            openContactModal,
            selectedLeadPillar
          }}
        />
      </main>

      <Footer settings={settings} onOpenContactModal={() => openContactModal('Enterprise')} />

      {contactModalOpen && (
        <MultiStepLeadForm
          services={services}
          defaultPillar={selectedLeadPillar}
          isModal={true}
          onCloseModal={() => setContactModalOpen(false)}
        />
      )}

      <CookieConsentBanner />
    </div>
  );
};

export default PublicLayout;

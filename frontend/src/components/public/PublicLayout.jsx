import React, { useState, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import Navbar from "./Navbar";
import Footer from "./Footer";
import MultiStepLeadForm from "./MultiStepLeadForm";
import CookieConsentBanner from "./CookieConsentBanner";
import PageLoader, { RouteProgressBar } from "./PageLoader";
import {
  settingsApi,
  resolveAssetUrl,
  servicesApi,
  reportsApi,
  articlesApi,
  heroSlidesApi,
  coverageApi,
  partnersApi,
  galleryApi,
} from "../../services/api";

const PublicLayout = () => {
  const location = useLocation();
  const { lang } = useLanguage();
  const previousProgressPath = useRef(location.pathname);
  const previousScrollPath = useRef(location.pathname);
  const withoutLanguagePrefix = (pathname) => pathname.replace(/^\/en(?=\/|$)/, "") || "/";

  const [settings, setSettings] = useState(null);
  const [services, setServices] = useState([]);
  const [reports, setReports] = useState([]);
  const [articles, setArticles] = useState([]);
  const [heroSlides, setHeroSlides] = useState([]);
  const [coveragePoints, setCoveragePoints] = useState([]);
  const [partners, setPartners] = useState([]);
  const [gallerySection, setGallerySection] = useState(null);
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [routeLoading, setRouteLoading] = useState(false);

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedLeadPillar, setSelectedLeadPillar] = useState("Enterprise");

  useEffect(() => {
    let isCurrentRequest = true;
    const fetchPortalData = async () => {
      const minDelay = new Promise((resolve) => setTimeout(resolve, 700));
      try {
        const [
          settingsRes,
          servicesRes,
          reportsRes,
          articlesRes,
          slidesRes,
          coverageRes,
          partnersRes,
          gallerySectionRes,
          galleryItemsRes,
        ] = await Promise.all([
          settingsApi.get(),
          servicesApi.getAll(false),
          reportsApi.getAll(false),
          articlesApi.getAll({ all: false, limit: 12 }),
          heroSlidesApi.getAll(false),
          coverageApi.getAll(),
          partnersApi.getAll().catch((error) => {
            console.warn("Failed to load partner logos:", error);
            return { data: { data: [] } };
          }),
          galleryApi.getSection().catch((error) => {
            console.warn("Failed to load gallery section:", error);
            return { data: { data: null } };
          }),
          galleryApi.getItems().catch((error) => {
            console.warn("Failed to load gallery images:", error);
            return { data: { data: [] } };
          }),
        ]);

        if (!isCurrentRequest) return;
        setSettings(settingsRes.data.data);
        setServices(servicesRes.data.data || []);
        setReports(reportsRes.data.data || []);
        setArticles(articlesRes.data.data || []);
        setHeroSlides(slidesRes.data.data || []);
        setCoveragePoints(coverageRes.data.data || []);
        setPartners(partnersRes.data.data || []);
        setGallerySection(gallerySectionRes.data.data || null);
        setGalleryItems(galleryItemsRes.data.data || []);
      } catch (err) {
        if (isCurrentRequest)
          console.error("Failed to load global public portal data:", err);
      } finally {
        await minDelay;
        if (isCurrentRequest) setLoading(false);
      }
    };

    fetchPortalData();
    return () => {
      isCurrentRequest = false;
    };
  }, [lang]);

  useEffect(() => {
    if (!settings) return;
    const title = settings.meta_title || settings.company_name;
    if (title) document.title = title;

    const setMeta = (name, content) => {
      if (!content) return;
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.name = name;
        document.head.appendChild(tag);
      }
      tag.content = content;
    };
    setMeta("description", settings.meta_description);
    setMeta("keywords", settings.meta_keywords);

    if (settings.favicon_url) {
      let icon = document.querySelector('link[rel~="icon"]');
      if (!icon) {
        icon = document.createElement("link");
        icon.rel = "icon";
        document.head.appendChild(icon);
      }
      icon.href = resolveAssetUrl(settings.favicon_url);
      icon.type = "image/png";
    }
  }, [settings]);

  // Top progress bar on every route change
  useEffect(() => {
    if (loading) return undefined;
    const isLanguageOnlyNavigation =
      previousProgressPath.current !== location.pathname &&
      withoutLanguagePrefix(previousProgressPath.current) === withoutLanguagePrefix(location.pathname);
    previousProgressPath.current = location.pathname;
    if (isLanguageOnlyNavigation) {
      setRouteLoading(false);
      return undefined;
    }
    setRouteLoading(true);
    const timer = setTimeout(() => setRouteLoading(false), 550);
    return () => clearTimeout(timer);
  }, [location.pathname, loading]);

  // Smooth scroll support for cross-page hash links (e.g. /#business, /#coverage)
  useEffect(() => {
    if (loading) return undefined;
    const isLanguageOnlyNavigation =
      previousScrollPath.current !== location.pathname &&
      withoutLanguagePrefix(previousScrollPath.current) === withoutLanguagePrefix(location.pathname);
    previousScrollPath.current = location.pathname;
    if (isLanguageOnlyNavigation) return undefined;
    if (location.hash) {
      const targetId = location.hash.replace("#", "");
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
    return undefined;
  }, [location.pathname, location.hash, loading]);

  const openContactModal = (pillarName = "Enterprise") => {
    setSelectedLeadPillar(pillarName || "Enterprise");
    setContactModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <PageLoader
        loading={loading}
        companyName={settings?.company_name}
        logoUrl={resolveAssetUrl(settings?.logo_dark_url)}
      />
      <RouteProgressBar active={routeLoading} />

      <Navbar
        settings={settings}
        services={services}
        reports={reports}
        articles={articles}
        onOpenContactModal={() => openContactModal("Enterprise")}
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
            partners,
            gallerySection,
            galleryItems,
            loading,
            openContactModal,
            selectedLeadPillar,
          }}
        />
      </main>

      <Footer
        settings={settings}
        onOpenContactModal={() => openContactModal("Enterprise")}
      />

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

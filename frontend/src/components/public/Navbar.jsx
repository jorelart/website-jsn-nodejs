import React, { useState, useEffect, useRef } from "react";
import Link from "./LocalizedLink";
import {
  Menu,
  X,
  ArrowUpRight,
  ChevronDown,
  FileText,
  Download,
  Calendar,
  ArrowRight,
  Sparkles,
  Phone,
  Mail,
  Wallet,
  Gauge,
} from "lucide-react";
import { DynamicIcon } from "../../utils/iconMap";
import { resolveAssetUrl } from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

const formatShortDate = (dateStr, lang = "id") => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(lang === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const Navbar = ({
  settings,
  services = [],
  reports = [],
  articles = [],
  onOpenContactModal,
}) => {
  const { t, lang, pick } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMega, setActiveMega] = useState(null); // 'business' | 'investor' | 'media' | null
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 0);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleMouseEnterMega = (menuKey) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveMega(menuKey);
  };

  const handleMouseLeaveMega = () => {
    closeTimerRef.current = setTimeout(() => {
      setActiveMega(null);
    }, 140);
  };

  const closeAllMenus = () => {
    setActiveMega(null);
    setMobileOpen(false);
    setMobileExpanded(null);
  };

  const companyName = settings?.company_name || "PT JSN Telekomunikasi Tbk";
  const shortBrand = companyName.replace(/^PT\s+/i, "").split(" ")[0] || "JSN";
  const contactPhone = settings?.footer_phone || "+62 21 5088 9900";
  const contactEmail =
    settings?.footer_email || "corporate.secretary@jsn.co.id";

  const latestMegaArticles = articles.slice(0, 4);
  const latestMegaReports = reports.slice(0, 3);

  return (
    <header
      onMouseLeave={handleMouseLeaveMega}
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-md border-b border-gray-100"
          : "bg-white border-b border-gray-100"
      }`}
    >
      {/* Top Corporate Bar (No IDX Ticker — Clean Corporate Contact & CMS Portal Link) */}
      <div
        aria-hidden={scrolled}
        className={`overflow-hidden bg-brand-gradient text-white text-xs transition-[max-height,opacity,transform] duration-300 ease-in-out ${
          scrolled
            ? "pointer-events-none max-h-0 -translate-y-2 opacity-0"
            : "max-h-12 translate-y-0 opacity-100"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href={`tel:${contactPhone}`}
              tabIndex={scrolled ? -1 : 0}
              className="inline-flex items-center gap-1.5 font-semibold text-white/95 hover:text-white transition"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{contactPhone}</span>
            </a>
            <span className="text-white/30 hidden sm:inline">|</span>
            <a
              href={`mailto:${contactEmail}`}
              tabIndex={scrolled ? -1 : 0}
              className="hidden sm:inline-flex items-center gap-1.5 font-medium text-white/90 hover:text-white transition"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{contactEmail}</span>
            </a>
          </div>

          <div className="flex items-center gap-4 text-white/90">
            <Link
              to="/speedtest"
              tabIndex={scrolled ? -1 : 0}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-white/95 hover:text-white transition font-semibold"
            >
              <Gauge className="h-3 w-3" />
              <span>Speedtest</span>
            </Link>
            <span className="text-white/30 hidden md:inline">|</span>
            <Link
              to="/#coverage"
              tabIndex={scrolled ? -1 : 0}
              className="hover:text-white transition hidden md:inline font-medium"
            >
              Coverage
            </Link>
            <span className="text-white/30 hidden md:inline">|</span>
            <Link
              to="https://new-billing.jsn.net.id"
              tabIndex={scrolled ? -1 : 0}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-white/95 hover:text-white transition font-semibold"
            >
              <Wallet className="h-3 w-3" />
              <span>Billing</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation Bar */}
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={closeAllMenus}
          className="flex items-center gap-3 group"
        >
          {settings?.logo_dark_url ? (
            <img
              src={resolveAssetUrl(settings.logo_dark_url)}
              alt={companyName}
              className="h-10 max-w-40 object-contain transition-transform group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient text-white font-extrabold text-lg shadow-brand transition-transform group-hover:scale-105">
              {shortBrand.slice(0, 3).toUpperCase()}
            </div>
          )}
          <div className="leading-tight">
            <span className="sr-only">{companyName}</span>
            <span className="block text-[11px] font-medium text-gray-500">
              {t("navSubBrand")}
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links with Hover Mega Menu Triggers */}
        <nav className="hidden lg:flex items-center gap-7">
          <Link
            to="/"
            onMouseEnter={() => setActiveMega(null)}
            className="text-sm font-semibold text-gray-700 transition-colors hover:text-[#1b5ca2] py-2"
          >
            {t("navHome")}
          </Link>

          <Link
            to="/#about"
            onMouseEnter={() => setActiveMega(null)}
            className="text-sm font-semibold text-gray-700 transition-colors hover:text-[#1b5ca2] py-2"
          >
            {t("navAbout")}
          </Link>

          {/* BUSINESS MEGA MENU TRIGGER */}
          <div
            onMouseEnter={() => handleMouseEnterMega("business")}
            className="relative py-2"
          >
            <Link
              to="/#business"
              onClick={closeAllMenus}
              className={`inline-flex items-center gap-1 text-sm font-semibold transition-colors ${
                activeMega === "business"
                  ? "text-[#1b5ca2]"
                  : "text-gray-700 hover:text-[#1b5ca2]"
              }`}
            >
              <span>{t("navBusiness")}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  activeMega === "business" ? "rotate-180 text-[#227fc0]" : ""
                }`}
              />
            </Link>
          </div>

          {/* INVESTOR MEGA MENU TRIGGER */}
          <div
            onMouseEnter={() => handleMouseEnterMega("investor")}
            className="relative py-2"
          >
            <Link
              to="/#investor"
              onClick={closeAllMenus}
              className={`inline-flex items-center gap-1 text-sm font-semibold transition-colors ${
                activeMega === "investor"
                  ? "text-[#1b5ca2]"
                  : "text-gray-700 hover:text-[#1b5ca2]"
              }`}
            >
              <span>{t("navInvestor")}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  activeMega === "investor" ? "rotate-180 text-[#227fc0]" : ""
                }`}
              />
            </Link>
          </div>

          <Link
            to="/#coverage"
            onMouseEnter={() => setActiveMega(null)}
            className="text-sm font-semibold text-gray-700 transition-colors hover:text-[#1b5ca2] py-2"
          >
            Coverage
          </Link>

          {/* <Link
            to="/speedtest"
            onMouseEnter={() => setActiveMega(null)}
            className="text-sm font-semibold text-gray-700 transition-colors hover:text-[#1b5ca2] py-2"
          >
            Speedtest
          </Link> */}

          {/* MEDIA MEGA MENU TRIGGER */}
          <div
            onMouseEnter={() => handleMouseEnterMega("media")}
            className="relative py-2"
          >
            <Link
              to="/news"
              onClick={closeAllMenus}
              className={`inline-flex items-center gap-1 text-sm font-semibold transition-colors ${
                activeMega === "media"
                  ? "text-[#1b5ca2]"
                  : "text-gray-700 hover:text-[#1b5ca2]"
              }`}
            >
              <span>{t("navMedia")}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  activeMega === "media" ? "rotate-180 text-[#227fc0]" : ""
                }`}
              />
            </Link>
          </div>
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center gap-3">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => {
              closeAllMenus();
              onOpenContactModal();
            }}
            className="btn-primary text-sm px-6 py-2.5"
          >
            <span>{t("navContact")}</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex items-center justify-center rounded-xl border border-gray-200 p-2.5 text-gray-700 hover:bg-gray-50 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* =================================================================== */}
      {/* DESKTOP HOVER MEGA MENU DROPDOWN CONTAINER                          */}
      {/* =================================================================== */}
      {activeMega && (
        <div
          onMouseEnter={() => handleMouseEnterMega(activeMega)}
          onMouseLeave={handleMouseLeaveMega}
          className="hidden lg:block absolute left-0 right-0 top-full z-50 px-4 sm:px-6 lg:px-8 pt-2 pb-4"
        >
          <div className="mx-auto max-w-7xl rounded-2xl border border-gray-100 bg-white p-7 shadow-2xl">
            {/* 1. BUSINESS MEGA MENU */}
            {activeMega === "business" && (
              <div className="grid grid-cols-12 gap-8 items-stretch">
                <div className="col-span-4 flex flex-col justify-between rounded-2xl bg-brand-gradient p-6 text-white shadow-brand">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                      <Sparkles className="h-3 w-3" />
                      Our Business Pillars
                    </span>
                    <h3 className="mt-4 text-xl font-extrabold leading-snug">
                      End-to-End Connectivity &amp; ICT Infrastructure
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/85">
                      Solusi jaringan fiber optik dedicated, broadband
                      komersial, dan distribusi media 4K untuk skala nasional.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/20 flex items-center justify-between">
                    <Link
                      to="/#business"
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:underline"
                    >
                      <span>Explore All Solutions</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        closeAllMenus();
                        onOpenContactModal();
                      }}
                      className="rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#1b5ca2] hover:bg-brand-50 transition"
                    >
                      Consult Now
                    </button>
                  </div>
                </div>

                <div className="col-span-8 grid grid-cols-3 gap-5">
                  {services.map((pillar) => (
                    <Link
                      key={pillar.id}
                      to="/#business"
                      onClick={closeAllMenus}
                      className="group flex flex-col justify-between rounded-2xl border border-gray-100 bg-gray-50/70 p-5 transition-all hover:border-brand-300 hover:bg-white hover:shadow-soft"
                    >
                      <div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-sm transition-transform group-hover:scale-105">
                          <DynamicIcon name={pillar.icon} className="h-5 w-5" />
                        </div>
                        <h4 className="mt-4 text-base font-extrabold text-gray-900 group-hover:text-[#1b5ca2] transition-colors">
                          {pick(pillar, "title")}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-gray-600 line-clamp-3">
                          {pick(pillar, "short_description")}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-gray-900 group-hover:text-[#1b5ca2]">
                        <span>View Pillar</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 2. INVESTOR MEGA MENU */}
            {activeMega === "investor" && (
              <div className="grid grid-cols-12 gap-8 items-stretch">
                <div className="col-span-4 flex flex-col justify-between rounded-2xl bg-brand-50/80 border border-brand-200/70 p-6">
                  <div>
                    <span className="inline-block rounded-full bg-brand-gradient px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                      Corporate Governance
                    </span>
                    <h3 className="mt-3 text-xl font-extrabold text-gray-900">
                      Transparency &amp; Corporate Reports
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-gray-600">
                      Unduh laporan tahunan, laporan keuangan konsolidasian,
                      serta laporan keberlanjutan (ESG) resmi perseroan dalam
                      format PDF.
                    </p>
                  </div>

                  <Link
                    to="/#investor"
                    onClick={closeAllMenus}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1b5ca2] hover:text-[#227fc0]"
                  >
                    <span>Go to Report &amp; Announcement</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="col-span-8 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-400">
                      Latest Corporate Documents (PDF)
                    </h4>
                    <Link
                      to="/#investor"
                      onClick={closeAllMenus}
                      className="text-xs font-bold text-[#1b5ca2] hover:underline"
                    >
                      View All Reports
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    {latestMegaReports.map((rep) => (
                      <a
                        key={rep.id}
                        href={resolveAssetUrl(rep.file_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeAllMenus}
                        className="group flex flex-col justify-between rounded-2xl border border-gray-100 bg-gray-50/70 p-4 transition-all hover:border-brand-300 hover:bg-white hover:shadow-soft"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-[#1b5ca2] group-hover:bg-brand-gradient group-hover:text-white transition-all">
                              <FileText className="h-5 w-5" />
                            </div>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-gray-700 border border-gray-200">
                              FY {rep.year}
                            </span>
                          </div>
                          <span className="mt-3 block text-[11px] font-bold uppercase tracking-wider text-[#227fc0]">
                            {rep.category}
                          </span>
                          <h5 className="mt-1 text-sm font-bold text-gray-900 line-clamp-2 group-hover:text-[#1b5ca2]">
                            {pick(rep, "title")}
                          </h5>
                          {rep.description && (
                            <p className="mt-1.5 text-xs text-gray-500 line-clamp-2">
                              {rep.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] font-bold text-gray-700">
                          <span>PDF • {rep.file_size || "2.4 MB"}</span>
                          <span className="inline-flex items-center gap-1 text-[#1b5ca2]">
                            <Download className="h-3.5 w-3.5" />
                            Download
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. MEDIA MEGA MENU (DYNAMIC ARTICLES FROM /api/articles) */}
            {activeMega === "media" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#227fc0]">
                      Media Room &amp; Corporate Activities
                    </span>
                    <h3 className="text-lg font-extrabold text-gray-900">
                      Latest Press Releases &amp; News Updates
                    </h3>
                  </div>

                  <Link
                    to="/news"
                    onClick={closeAllMenus}
                    className="btn-primary text-xs px-5 py-2.5"
                  >
                    <span>View All Press Releases</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {latestMegaArticles.length === 0 ? (
                  <p className="py-6 text-center text-sm text-gray-500">
                    Belum ada rilis berita terbaru.
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-5">
                    {latestMegaArticles.map((art) => {
                      const thumb =
                        resolveAssetUrl(art.thumbnail_url) ||
                        "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80";

                      return (
                        <Link
                          key={art.id}
                          to={`/news/${art.slug}`}
                          onClick={closeAllMenus}
                          className="group flex flex-col rounded-2xl border border-gray-100 bg-gray-50/60 overflow-hidden transition-all hover:border-brand-300 hover:bg-white hover:shadow-soft"
                        >
                          <div className="relative h-32 w-full overflow-hidden bg-gray-200">
                            <img
                              src={thumb}
                              alt={art.title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute left-2.5 top-2.5 rounded-full bg-brand-gradient px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                              {art.category}
                            </span>
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-400">
                                <Calendar className="h-3 w-3 text-[#227fc0]" />
                                <span>
                                  {formatShortDate(art.published_at, lang)}
                                </span>
                              </div>
                              <h4 className="mt-1.5 text-xs sm:text-sm font-bold text-gray-900 line-clamp-2 leading-snug group-hover:text-[#1b5ca2] transition-colors">
                                {pick(art, "title")}
                              </h4>
                            </div>
                            <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1b5ca2]">
                              <span>Read Article</span>
                              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MOBILE ACCORDION DRAWER                                             */}
      {/* =================================================================== */}
      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pt-3 pb-6 shadow-xl lg:hidden max-h-[82vh] overflow-y-auto">
          <div className="flex flex-col space-y-1.5">
            <div className="flex justify-end px-3 pb-2">
              <LanguageSwitcher />
            </div>
            <Link
              to="/"
              onClick={closeAllMenus}
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-gray-800 hover:bg-brand-50"
            >
              {t("navHome")}
            </Link>

            <Link
              to="/#about"
              onClick={closeAllMenus}
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-gray-800 hover:bg-brand-50"
            >
              {t("navAbout")}
            </Link>

            {/* Mobile Business Accordion */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setMobileExpanded(
                    mobileExpanded === "business" ? null : "business",
                  )
                }
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-gray-800 hover:bg-brand-50"
              >
                <span>{t("navBusiness")}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileExpanded === "business"
                      ? "rotate-180 text-[#1b5ca2]"
                      : ""
                  }`}
                />
              </button>
              {mobileExpanded === "business" && (
                <div className="mt-1 ml-4 space-y-2 border-l-2 border-[#227fc0] pl-3 py-1">
                  {services.map((pillar) => (
                    <Link
                      key={pillar.id}
                      to="/#business"
                      onClick={closeAllMenus}
                      className="flex items-start gap-2.5 rounded-xl p-2 hover:bg-gray-50"
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-white">
                        <DynamicIcon name={pillar.icon} className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-gray-900">
                          {pick(pillar, "title")}
                        </p>
                        <p className="text-[11px] text-gray-500 line-clamp-1">
                          {pick(pillar, "short_description")}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Investor Accordion */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setMobileExpanded(
                    mobileExpanded === "investor" ? null : "investor",
                  )
                }
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-gray-800 hover:bg-brand-50"
              >
                <span>{t("navInvestor")}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileExpanded === "investor"
                      ? "rotate-180 text-[#1b5ca2]"
                      : ""
                  }`}
                />
              </button>
              {mobileExpanded === "investor" && (
                <div className="mt-1 ml-4 space-y-2 border-l-2 border-[#227fc0] pl-3 py-1">
                  {latestMegaReports.map((rep) => (
                    <a
                      key={rep.id}
                      href={resolveAssetUrl(rep.file_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeAllMenus}
                      className="block rounded-xl p-2 hover:bg-gray-50"
                    >
                      <span className="text-[10px] font-bold uppercase text-[#227fc0]">
                        {rep.category} • FY {rep.year}
                      </span>
                      <p className="text-xs font-bold text-gray-900 line-clamp-1">
                        {pick(rep, "title")}
                      </p>
                    </a>
                  ))}
                  <Link
                    to="/#investor"
                    onClick={closeAllMenus}
                    className="block px-2 py-1 text-xs font-extrabold text-[#1b5ca2]"
                  >
                    View All Reports →
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/#coverage"
              onClick={closeAllMenus}
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-gray-800 hover:bg-brand-50"
            >
              {t("navCoverage")}
            </Link>

            <Link
              to="/speedtest"
              onClick={closeAllMenus}
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-gray-800 hover:bg-brand-50"
            >
              Speedtest
            </Link>

            {/* Mobile Media Accordion */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setMobileExpanded(mobileExpanded === "media" ? null : "media")
                }
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-gray-800 hover:bg-brand-50"
              >
                <span>{t("navMedia")}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileExpanded === "media"
                      ? "rotate-180 text-[#1b5ca2]"
                      : ""
                  }`}
                />
              </button>
              {mobileExpanded === "media" && (
                <div className="mt-1 ml-4 space-y-2.5 border-l-2 border-[#227fc0] pl-3 py-2">
                  {latestMegaArticles.map((art) => (
                    <Link
                      key={art.id}
                      to={`/news/${art.slug}`}
                      onClick={closeAllMenus}
                      className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-gray-50"
                    >
                      <img
                        src={
                          resolveAssetUrl(art.thumbnail_url) ||
                          "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=300&q=80"
                        }
                        alt={art.title}
                        className="h-12 w-16 shrink-0 rounded-lg object-cover bg-gray-100"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-[#227fc0]">
                          {art.category} •{" "}
                          {formatShortDate(art.published_at, lang)}
                        </span>
                        <p className="text-xs font-bold text-gray-900 line-clamp-2">
                          {pick(art, "title")}
                        </p>
                      </div>
                    </Link>
                  ))}
                  <Link
                    to="/news"
                    onClick={closeAllMenus}
                    className="inline-flex items-center gap-1 px-1.5 pt-1 text-xs font-extrabold text-[#1b5ca2]"
                  >
                    <span>View All Press Releases</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  closeAllMenus();
                  onOpenContactModal();
                }}
                className="btn-primary w-full"
              >
                <span>{t("navContact")}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

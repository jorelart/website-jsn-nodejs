import React, { useState, useEffect } from "react";
import { useLanguage } from "../../context/LanguageContext";

export const RouteProgressBar = ({ active }) => {
  if (!active) return null;
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-1 overflow-hidden bg-brand-100">
      <div className="h-full w-1/2 bg-brand-gradient loader-bar-sweep rounded-full" />
    </div>
  );
};

const PageLoader = ({ loading, companyName = "PT JSN Telekomunikasi Tbk", logoUrl = '' }) => {
  const { t } = useLanguage();
  const [rendered, setRendered] = useState(true);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setRendered(false), 450);
      return () => clearTimeout(timer);
    } else {
      setRendered(true);
    }
  }, [loading]);

  if (!rendered) return null;

  const shortBrand = companyName.replace(/^PT\s+/i, "").split(" ")[0] || "JSN";

  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-white transition-all duration-500 ${
        loading
          ? "opacity-100 visible"
          : "opacity-0 invisible pointer-events-none"
      }`}
    >
      {/* Decorative Background Soft Glow */}
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#227fc0]/10 blur-3xl" />

      {/* Animated Dual Ring Emblem */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-4 border-brand-100" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[#1b5ca2] border-r-[#227fc0]" />
        <span className="absolute inset-2 animate-ping rounded-full bg-[#227fc0]/15" />
        {!logoUrl && <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white font-extrabold text-lg shadow-brand">
          {shortBrand.slice(0, 3).toUpperCase()}
        </div>}
        {logoUrl && <img src={logoUrl} alt={companyName} className="relative h-14 w-14 rounded-2xl bg-white p-2 object-contain shadow-brand" />}
      </div>

      {/* Typography & Sweeping Progress Bar */}
      <div className="mt-6 text-center space-y-2 px-4">
        <p className="text-sm font-extrabold tracking-tight text-gray-900">
          {t("loaderTitle")}
        </p>
        <p className="text-xs font-medium text-gray-500">{t("loaderSub")}</p>

        <div className="mx-auto mt-4 h-1.5 w-52 overflow-hidden rounded-full bg-gray-100">
          <div className="h-full w-1/2 rounded-full bg-brand-gradient loader-bar-sweep" />
        </div>
      </div>
    </div>
  );
};

export default PageLoader;

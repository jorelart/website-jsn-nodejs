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

const PageLoader = ({
  loading,
  companyName = "PT JSN Telekomunikasi Tbk",
  logoUrl = "",
}) => {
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

  return (
    <div
      className={`loading-overlay fixed inset-0 z-[70] flex flex-col items-center justify-center bg-white transition-all duration-500 ${
        loading
          ? "opacity-100 visible"
          : "opacity-0 invisible pointer-events-none"
      }`}
    >
      <svg
        className="loader-logo"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 230.28 58.89"
        role="img"
        aria-label={companyName}
      >
        <defs>
          <linearGradient
            id="jsn-loader-gradient"
            y1="29.45"
            x2="230.28"
            y2="29.45"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#008ccf" />
            <stop offset=".41" stopColor="#0087c9" />
            <stop offset=".65" stopColor="#006ea8" />
            <stop offset="1" stopColor="#0068a1" />
          </linearGradient>
        </defs>
        <path
          className="loader-logo-path"
          d="M152.06 1.83h29.48l15.75 41.24H199l12.79-41.24h17.12l-17.65 55.24H182l-15.85-41.25h-1.82l-12.81 41.25h-17.11zm-95.72 0h16.81l-10.56 33a78.5 78.5 0 0 1-4.42 11.5 19.9 19.9 0 0 1-4.81 6.1 20.44 20.44 0 0 1-9.27 4.26Q38.51 57.9 27 57.89q-14 0-19.74-1.49c-4.65-1.21-6.7-4.23-6.18-9.06a43.3 43.3 0 0 1 2-8.34c.48-1.51 1.13-3.44 1.93-5.78h16.8a48 48 0 0 0-1.69 6.11 3.36 3.36 0 0 0 .33 2.42c.88 1.21 4.17 1.82 9.85 1.82 6 0 9.9-.62 11.76-1.87A6.1 6.1 0 0 0 44 39.51a32 32 0 0 0 1.9-5zm38.54 43.36H65.25l-4 12.69h32.28q14.89 0 20.5-.48a29.6 29.6 0 0 0 8.51-1.86 15.8 15.8 0 0 0 5.72-4.17q3.3-3.81 5.81-11.61 1.91-6 1.66-9.12a6.52 6.52 0 0 0-2.69-5 14.4 14.4 0 0 0-6.51-2.08Q122.2 23 109 22.62q-15.72-.51-17.5-1-2.13-.66-1.21-3.56a5.08 5.08 0 0 1 3.54-3.72q2.55-.66 13.27-.66h35.36l4-12.68H114.1Q96.88 1 91 1.83a19 19 0 0 0-9.55 3.82q-4.78 3.86-7.78 13.21c-1.78 5.56-2 9.52-.7 11.91a6.7 6.7 0 0 0 4.09 3.09A35 35 0 0 0 86 35c2 .06 6.46.24 13.23.57q9.92.48 13 .48c2.67.06 4.36.36 5.06.91s.78 1.66.26 3.3q-1.08 3.4-3.2 4.17a11.8 11.8 0 0 1-3.58.64q-2.19.09-12.85.13Z"
          fill="none"
          stroke="url(#jsn-loader-gradient)"
          strokeMiterlimit="10"
          strokeWidth="2"
          fillRule="evenodd"
        />
      </svg>

      {/* Typography & Sweeping Progress Bar */}
      <div className="mt-6 text-center space-y-2 px-4">
        {/* <p className="text-sm font-extrabold tracking-tight text-gray-900">
          {t("loaderTitle")}
        </p>
        <p className="text-xs font-medium text-gray-500">{t("loaderSub")}</p> */}

        <div className="mx-auto mt-4 h-1.5 w-52 overflow-hidden rounded-full bg-gray-100">
          <div className="h-full w-1/2 rounded-full bg-brand-gradient loader-bar-sweep" />
        </div>
      </div>
    </div>
  );
};

export default PageLoader;

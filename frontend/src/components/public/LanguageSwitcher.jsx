import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

const LANGUAGES = [
  {
    code: "id",
    name: "Bahasa Indonesia",
    shortName: "ID",
    flag: "https://flagcdn.com/w40/id.png",
    alt: "Bendera Indonesia",
  },
  {
    code: "en",
    name: "English",
    shortName: "EN",
    flag: "https://flagcdn.com/w40/gb.png",
    alt: "Flag of the United Kingdom",
  },
];

const LanguageSwitcher = ({ className = "" }) => {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const currentLanguage =
    LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0];

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const selectLanguage = (code) => {
    setOpen(false);
    setLang(code);
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Bahasa saat ini: ${currentLanguage.name}. Pilih bahasa`}
        className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-[11px] font-extrabold text-gray-700 transition hover:border-brand-300 hover:bg-brand-50"
      >
        <img
          src={currentLanguage.flag}
          alt={currentLanguage.alt}
          className="h-4 w-6 rounded-sm object-cover shadow-sm"
        />
        <span>{currentLanguage.shortName}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Pilih bahasa"
          className="absolute right-0 top-full z-[80] mt-2 min-w-48 overflow-hidden rounded-xl border border-gray-100 bg-white p-1.5 shadow-xl"
        >
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              role="menuitemradio"
              aria-checked={lang === item.code}
              onClick={() => selectLanguage(item.code)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs transition ${lang === item.code ? "bg-brand-50 font-extrabold text-[#1b5ca2]" : "font-semibold text-gray-700 hover:bg-gray-50"}`}
            >
              <img
                src={item.flag}
                alt={item.alt}
                className="h-4 w-6 rounded-sm object-cover shadow-sm"
              />
              <span className="flex-1">{item.name}</span>
              <span className="text-[10px] font-extrabold text-gray-400">
                {item.shortName}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;

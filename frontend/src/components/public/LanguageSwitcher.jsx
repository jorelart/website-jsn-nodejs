import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const LanguageSwitcher = ({ className = '' }) => {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 p-1 ${className}`}
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="ml-1.5 h-3.5 w-3.5 text-[#227fc0]" />
      {['id', 'en'].map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide transition-all ${
            lang === code
              ? 'bg-brand-gradient text-white shadow-sm'
              : 'text-gray-500 hover:text-[#1b5ca2]'
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;

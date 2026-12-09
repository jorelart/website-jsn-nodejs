import React, { useState, useEffect } from 'react';
import { Cookie } from 'lucide-react';

const STORAGE_KEY = 'jsn_cookie_consent_accepted';

const CookieConsentBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      setVisible(true);
    }
  }, []);

  const handleAccept = (mode) => {
    localStorage.setItem(STORAGE_KEY, mode);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-800 bg-gray-900/95 backdrop-blur-md p-5 text-white shadow-2xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-sm">
            <Cookie className="h-5 w-5" />
          </div>
          <div className="text-xs sm:text-sm text-gray-300 leading-relaxed">
            <span className="font-bold text-white">Kami Menghargai Privasi Digital Anda. </span>
            Situs ini menggunakan cookie esensial dan analitik untuk memastikan pengalaman penelusuran terbaik sesuai standar perlindungan data pelanggan telekomunikasi.
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 self-end sm:self-center">
          <button
            type="button"
            onClick={() => handleAccept('essential')}
            className="rounded-full border border-gray-700 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-gray-800 hover:text-white transition"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => handleAccept('all')}
            className="btn-primary px-5 py-2 text-xs"
          >
            Accept All Cookies
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsentBanner;

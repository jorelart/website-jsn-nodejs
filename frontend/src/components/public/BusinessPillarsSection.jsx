import React, { useState } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { DynamicIcon } from '../../utils/iconMap';
import { useLanguage } from '../../context/LanguageContext';

const BusinessPillarsSection = ({ services, onSelectPillarForLead }) => {
  const { t, pick } = useLanguage();
  const [selectedPillar, setSelectedPillar] = useState(null);

  return (
    <section id="business" className="bg-gray-50 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <span className="inline-block rounded-full bg-brand-100 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1b5ca2]">
            {t('pillarsBadge')}
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {t('pillarsTitle')}
          </h2>
          <p className="text-base text-gray-600">
            {t('pillarsSubtitle')}
          </p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {services.map((pillar, index) => (
            <div
              key={pillar.id}
              className="card-corporate flex flex-col justify-between p-8 hover:-translate-y-1.5 hover:border-brand-300 group"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-brand transition-transform group-hover:scale-105">
                    <DynamicIcon name={pillar.icon} className="h-7 w-7" />
                  </div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-gray-300">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="text-2xl font-extrabold text-gray-900">{pick(pillar, 'title')}</h3>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">
                  {pick(pillar, 'short_description')}
                </p>

                {Array.isArray(pillar.features) && pillar.features.length > 0 && (
                  <ul className="mt-6 space-y-2.5 border-t border-gray-100 pt-5">
                    {pillar.features.slice(0, 4).map((feat, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-gray-700"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[#1b5ca2]">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{pick(pillar, 'features')?.[i] || feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-8 pt-4 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedPillar(pillar)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-900 group-hover:text-[#1b5ca2] transition-colors"
                >
                  <span>{t('pillarsLearnMore')}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectPillarForLead(pick(pillar, 'title'))}
                  className="rounded-full bg-gray-100 px-3.5 py-1.5 text-xs font-bold text-gray-800 hover:bg-brand-gradient hover:text-white transition-all"
                >
                  {t('pillarsInquire')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pillar Detail Modal */}
      {selectedPillar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedPillar(null)}
              className="absolute right-5 top-5 rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200 hover:text-gray-900"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-brand">
                <DynamicIcon name={selectedPillar.icon} className="h-7 w-7" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#227fc0]">
                  {t('pillarsModalBadge')}
                </span>
                <h3 className="text-2xl font-extrabold text-gray-900">{pick(selectedPillar, 'title')}</h3>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-gray-600">
              {pick(selectedPillar, 'full_description') || pick(selectedPillar, 'short_description')}
            </p>

            {Array.isArray(selectedPillar.features) && selectedPillar.features.length > 0 && (
              <div className="mt-6 rounded-2xl bg-brand-50/60 border border-brand-100 p-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#1b5ca2] mb-3">
                  {t('pillarsModalCapabilities')}
                </h4>
                <ul className="space-y-2.5">
                  {selectedPillar.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2.5 text-sm font-semibold text-gray-800"
                    >
                      <Check className="h-4 w-4 text-[#227fc0] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedPillar(null)}
                className="btn-outline-dark px-5 py-2.5 text-xs sm:text-sm"
              >
                {t('pillarsModalClose')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = selectedPillar.title;
                  setSelectedPillar(null);
                  onSelectPillarForLead(title);
                }}
                className="btn-primary px-6 py-2.5 text-xs sm:text-sm"
              >
                <span>{t('pillarsModalRegisterPrefix')} {selectedPillar.title} Solution</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default BusinessPillarsSection;

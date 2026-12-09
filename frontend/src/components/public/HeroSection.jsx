import React, { useState, useEffect, useCallback } from 'react';
import Link from './LocalizedLink';
import {
  ArrowRight,
  PhoneCall,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

const AUTO_SLIDE_MS = 5000;

const HeroSection = ({ settings, slides = [], onOpenContactModal }) => {
  const { t, pick } = useLanguage();
  const effectiveSlides =
    slides.length > 0
      ? slides
      : [
          {
            id: 'fallback-1',
            badge:
              settings?.hero_badge || 'NEXT-GEN FIBER OPTIC & ICT INFRASTRUCTURE',
            title:
              settings?.hero_title ||
              'Transforming Indonesia Through Reliable Digital Connectivity',
            subtitle:
              settings?.hero_subtitle ||
              'Mengoperasikan jaringan fiber optik berkapasitas tinggi dan solusi ICT korporasi terintegrasi di seluruh Nusantara.',
            cta_primary_text: settings?.hero_cta_primary || 'Get to Know Us',
            cta_primary_link: '/#business',
            image_url:
              settings?.hero_image_url ||
              'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=85'
          }
        ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = effectiveSlides.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (currentIndex >= slideCount) {
      setCurrentIndex(0);
    }
  }, [slideCount, currentIndex]);

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return undefined;
    const timer = setInterval(nextSlide, AUTO_SLIDE_MS);
    return () => clearInterval(timer);
  }, [slideCount, isPaused, nextSlide]);

  const stats = [
    {
      value: settings?.stat_1_value || '5M+',
      label: settings?.stat_1_label || 'Homepasses'
    },
    {
      value: settings?.stat_2_value || '3',
      label: settings?.stat_2_label || 'Pillars of Business'
    },
    {
      value: settings?.stat_3_value || '99.95%',
      label: settings?.stat_3_label || 'Backbone SLA Uptime'
    },
    {
      value: settings?.stat_4_value || '48+',
      label: settings?.stat_4_label || 'Cities & Metro Coverage'
    }
  ];

  const activeSlide = effectiveSlides[currentIndex] || effectiveSlides[0];
  const ctaSecondaryLabel = settings?.hero_cta_secondary || 'Contact Us';

  const renderPrimaryCta = (slide) => {
    const link = slide.cta_primary_link || '/#business';
    const text = pick(slide, 'cta_primary_text') || t('pillarsBadge');
    const isExternal = link.startsWith('http://') || link.startsWith('https://');

    if (isExternal) {
      return (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary px-7 py-3.5 text-sm sm:text-base"
        >
          <span>{text}</span>
          <ArrowRight className="h-4 w-4" />
        </a>
      );
    }

    return (
      <Link
        to={link.startsWith('#') ? `/${link}` : link}
        className="btn-primary px-7 py-3.5 text-sm sm:text-base"
      >
        <span>{text}</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    );
  };

  return (
    <section id="home" className="relative w-full bg-white pb-12">
      {/* FULL-BLEED / FULL-WIDTH SLIDER CONTAINER */}
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative w-full min-h-[560px] sm:min-h-[620px] lg:min-h-[660px] overflow-hidden bg-gray-950 flex items-center"
      >
        {/* Background Slides Stack */}
        {effectiveSlides.map((slide, idx) => {
          const isCurrent = idx === currentIndex;
          const imgUrl =
            resolveAssetUrl(slide.image_url) ||
            'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=85';

          return (
            <div
              key={slide.id || idx}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={imgUrl}
                alt={slide.title}
                className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out ${
                  isCurrent ? 'scale-105' : 'scale-100'
                }`}
              />
              {/* Dark Corporate Blue-Slate Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-[#0B2748]/75 to-gray-950/25" />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950/75 via-transparent to-gray-950/20" />
              <div className="hero-tech-grid absolute inset-0 opacity-25" aria-hidden="true" />
            </div>
          );
        })}

        {/* Foreground Slide Content */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6 lg:pl-4">
            {pick(activeSlide, 'badge') && (
              <div className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/40 bg-[#227fc0]/25 backdrop-blur-md px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-200">
                <span className="h-2 w-2 rounded-full bg-sky-300 animate-pulse" />
                <span>{pick(activeSlide, 'badge')}</span>
              </div>
            )}

            <h1
              key={`title-${activeSlide.id}-${currentIndex}`}
              className="max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-[-0.045em] text-white sm:text-5xl lg:text-[64px] lg:leading-[1.08] drop-shadow-sm"
            >
              {pick(activeSlide, 'title')}
            </h1>

            <p
              key={`sub-${activeSlide.id}-${currentIndex}`}
              className="max-w-xl text-base leading-8 tracking-[-0.01em] text-gray-200 sm:text-lg sm:leading-8"
            >
              {pick(activeSlide, 'subtitle')}
            </p>

            {/* Dual Pill CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              {renderPrimaryCta(activeSlide)}

              <button
                type="button"
                onClick={() => onOpenContactModal()}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur-md px-7 py-3.5 text-sm sm:text-base font-bold text-white transition-all hover:bg-white hover:text-[#1b5ca2]"
              >
                <PhoneCall className="h-4 w-4 text-sky-300" />
                <span>{ctaSecondaryLabel}</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-semibold text-gray-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sky-300" />
                <span>{t('heroTrust1')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-sky-300" />
                <span>{t('heroTrust2')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Left / Right Navigation Arrows */}
        {slideCount > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous Slide"
              className="hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-30 h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-gray-950/40 text-white backdrop-blur-md transition hover:border-[#227fc0] hover:bg-brand-gradient"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next Slide"
              className="hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-30 h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-gray-950/40 text-white backdrop-blur-md transition hover:border-[#227fc0] hover:bg-brand-gradient"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        {/* Bottom Slide Dots & Progress Bar */}
        {slideCount > 1 && (
          <div className="absolute bottom-14 sm:bottom-16 left-0 right-0 z-30">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-2.5">
                {effectiveSlides.map((s, idx) => {
                  const active = idx === currentIndex;
                  return (
                    <button
                      key={s.id || idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`relative h-2.5 rounded-full overflow-hidden transition-all duration-300 ${
                        active ? 'w-12 bg-white/30' : 'w-2.5 bg-white/40 hover:bg-white/70'
                      }`}
                    >
                      {active && (
                        <span
                          key={`prog-${currentIndex}-${isPaused}`}
                          className="absolute inset-y-0 left-0 bg-brand-gradient rounded-full"
                          style={
                            isPaused
                              ? { width: '100%' }
                              : { animation: `slideProgress ${AUTO_SLIDE_MS}ms linear forwards` }
                          }
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 sm:hidden">
                <button
                  type="button"
                  onClick={prevSlide}
                  className="rounded-full border border-white/25 bg-gray-950/50 p-2 text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  className="rounded-full border border-white/25 bg-gray-950/50 p-2 text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <span className="hidden sm:inline-block text-xs font-bold tracking-widest text-white/80">
                0{currentIndex + 1} / 0{slideCount}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Overlapping Corporate KPI Cards Below Slider */}
      <div className="relative z-30 mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="card-corporate p-6 hover:border-brand-300 hover:-translate-y-1 group"
            >
              <div className="h-1.5 w-10 rounded-full bg-brand-gradient mb-4 transition-all group-hover:w-16" />
              <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
                {stat.value}
              </p>
              <p className="mt-1.5 text-xs sm:text-sm font-semibold text-gray-600">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

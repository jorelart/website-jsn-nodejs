import React from 'react';
import Link from './LocalizedLink';
import { ArrowRight, Globe2, Award, Cpu } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

const HIGHLIGHTS = [
  {
    icon: Globe2,
    title: 'Nationwide Fiber Footprint',
    desc: 'Jaringan tulang punggung serat optik antarkota yang menghubungkan pusat bisnis, kawasan industri, dan pemukiman modern.'
  },
  {
    icon: Cpu,
    title: 'Enterprise-Grade ICT Ecosystem',
    desc: 'Integrasi menyeluruh mulai dari konektivitas dedicated, cloud interconnect, hingga keamanan siber terkelola.'
  },
  {
    icon: Award,
    title: 'Good Corporate Governance',
    desc: 'Standar transparansi, kepatuhan regulasi telekomunikasi, dan keberlanjutan ESG kelas perusahaan nasional.'
  }
];

const AboutSection = ({ settings }) => {
  const { t, pick } = useLanguage();
  const companyName = settings?.company_name || 'PT JSN Telekomunikasi Tbk';
  const aboutTitle =
    settings?.about_title ||
    "Building the Digital Backbone for Indonesia's Sustainable Growth";
  const summary =
    settings?.about_summary ||
    'Sebagai penyedia infrastruktur telekomunikasi dan layanan internet terkemuka di Indonesia, kami berkomitmen menghadirkan jaringan tetap pita lebar (fixed broadband), Metro-Ethernet berkapasitas multi-terabit, dan solusi ICT digital berstandar global.';
  const buttonText = settings?.about_button_text || 'Explore Coverage Network';
  const buttonLink = settings?.about_button_link || '/#coverage';
  const bgImage =
    resolveAssetUrl(settings?.about_image_url) ||
    'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1600&q=85';

  const isExternal =
    buttonLink.startsWith('http://') || buttonLink.startsWith('https://');

  return (
    <section id="about" className="bg-white py-20 lg:py-24 border-t border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Main About Showcase Card: Full Background Image + Left Gradient Color Shade */}
        <div className="group relative overflow-hidden rounded-3xl min-h-[380px] sm:min-h-[440px] flex items-center shadow-2xl border border-brand-100">
          {/* Full Background Image */}
          <img
            src={bgImage}
            alt={aboutTitle}
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />

          {/* Left Color Gradient Shade (linear-gradient #1b5ca2 -> #227fc0 fading right) */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16, 56, 100, 0.96) 0%, rgba(27, 92, 162, 0.93) 44%, rgba(34, 127, 192, 0.62) 72%, rgba(34, 127, 192, 0.08) 100%)'
            }}
          />

          {/* Left Card Content (Title, Description, Button) */}
          <div className="relative z-10 max-w-2xl p-8 sm:p-12 lg:p-16 space-y-5 text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <span className="h-2 w-2 rounded-full bg-sky-300 animate-pulse" />
              <span>{t('aboutBadgePrefix')} {companyName}</span>
            </span>

            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.16]">
              {pick(settings, 'about_title') || aboutTitle}
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-white/90">
              {pick(settings, 'about_summary') || summary}
            </p>

            <div className="pt-2">
              {isExternal ? (
                <a
                  href={buttonLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-[#1b5ca2] shadow-lg transition-all duration-200 hover:bg-brand-50 hover:-translate-y-0.5"
                >
                  <span>{buttonText}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              ) : (
                <Link
                  to={buttonLink.startsWith('#') ? `/${buttonLink}` : buttonLink}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-[#1b5ca2] shadow-lg transition-all duration-200 hover:bg-brand-50 hover:-translate-y-0.5"
                >
                  <span>{buttonText}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Supporting Corporate Highlights */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-gray-100 bg-gray-50/80 p-6 transition-all hover:bg-white hover:border-brand-300 hover:shadow-soft group"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-sm transition-transform group-hover:scale-105">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-gray-900">{t(`aboutHl${idx + 1}Title`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{t(`aboutHl${idx + 1}Desc`)}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;

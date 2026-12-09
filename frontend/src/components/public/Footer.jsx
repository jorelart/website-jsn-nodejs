import React from 'react';
import Link from './LocalizedLink';
import { MapPin, Mail, Phone, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';

const Footer = ({ settings, onOpenContactModal }) => {
  const companyName = settings?.company_name || 'PT JSN Telekomunikasi Tbk';
  const address =
    settings?.footer_address ||
    'Menara Digital Nusantara Lt. 28, Jl. Jend. Sudirman Kav. 52-53, SCBD, Jakarta Selatan 12190';
  const email = settings?.footer_email || 'corporate.secretary@jsn.co.id';
  const phone = settings?.footer_phone || '+62 21 5088 9900';
  const copyright =
    settings?.footer_copyright ||
    `© ${new Date().getFullYear()} ${companyName}. All Rights Reserved.`;

  return (
    <footer className="bg-gray-950 text-gray-300 pt-16 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 pb-14 border-b border-gray-800 lg:grid-cols-12">
          {/* Corporate Identity & Headquarters */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="flex items-center gap-3">
              {settings?.logo_light_url ? (
                <img src={resolveAssetUrl(settings.logo_light_url)} alt={companyName} className="h-10 max-w-40 object-contain" />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient text-white font-extrabold text-lg shadow-brand">JSN</div>
              )}
              <div>
                <span className="sr-only">{companyName}</span>
                <span className="block text-xs text-gray-400">
                  {settings?.company_tagline || 'Empowering Digital Connectivity'}
                </span>
              </div>
            </Link>

            <div className="space-y-3 text-sm text-gray-400">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#38AAF5] shrink-0 mt-1" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#38AAF5] shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-white transition">
                  {email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#38AAF5] shrink-0" />
                <a href={`tel:${phone}`} className="hover:text-white transition">
                  {phone}
                </a>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-gray-800 bg-gray-900 px-3.5 py-1.5 text-xs font-semibold text-gray-300">
              <ShieldCheck className="h-3.5 w-3.5 text-[#38AAF5]" />
              <span>ISO 27001 &amp; Nationwide Fiber SLA 99.95%</span>
            </div>
          </div>

          {/* 4 Columns of Navigation Links */}
          <div className="lg:col-span-8 grid grid-cols-2 gap-8 sm:grid-cols-4">
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-4">
                Company
              </h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li>
                  <Link to="/#about" className="hover:text-[#38AAF5] transition">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/#about" className="hover:text-[#38AAF5] transition">
                    Leadership &amp; GCG
                  </Link>
                </li>
                <li>
                  <Link to="/#coverage" className="hover:text-[#38AAF5] transition">
                    Coverage Area Map
                  </Link>
                </li>
                <li>
                  <Link to="/#investor" className="hover:text-[#38AAF5] transition">
                    Sustainability (ESG)
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-4">
                Our Business
              </h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li>
                  <Link to="/#business" className="hover:text-[#38AAF5] transition">
                    Enterprise Solutions
                  </Link>
                </li>
                <li>
                  <Link to="/#business" className="hover:text-[#38AAF5] transition">
                    Commercial Broadband
                  </Link>
                </li>
                <li>
                  <Link to="/#business" className="hover:text-[#38AAF5] transition">
                    Media &amp; IPTV
                  </Link>
                </li>
                <li>
                  <Link to="/#register" className="hover:text-[#38AAF5] transition">
                    Partner Program
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-4">
                Governance
              </h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li>
                  <Link to="/#investor" className="hover:text-[#38AAF5] transition">
                    Annual Reports
                  </Link>
                </li>
                <li>
                  <Link to="/#investor" className="hover:text-[#38AAF5] transition">
                    Financial Statements
                  </Link>
                </li>
                <li>
                  <Link to="/#investor" className="hover:text-[#38AAF5] transition">
                    Corporate Disclosures
                  </Link>
                </li>
                <li>
                  <Link to="/#investor" className="hover:text-[#38AAF5] transition">
                    ESG Publications
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-4">
                Connect
              </h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li>
                  <Link to="/news" className="hover:text-[#38AAF5] transition">
                    Press Releases
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenContactModal}
                    className="inline-flex items-center gap-1 hover:text-[#38AAF5] transition text-left"
                  >
                    <span>Contact Sales</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </li>
                <li>
                  <Link to="/#register" className="hover:text-[#38AAF5] transition">
                    24/7 NOC Helpdesk
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#38AAF5] transition">
                    Admin CMS Login
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-gray-500">
          <p>{copyright}</p>
          <div className="flex flex-wrap gap-6">
            <Link to="/" className="hover:text-gray-300 transition">
              Privacy Policy
            </Link>
            <Link to="/" className="hover:text-gray-300 transition">
              Terms of Service
            </Link>
            <Link to="/" className="hover:text-gray-300 transition">
              Information Security Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

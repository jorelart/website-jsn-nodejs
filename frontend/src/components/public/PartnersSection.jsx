import React, { useEffect, useRef } from "react";
import $ from "jquery";
import "owl.carousel/dist/assets/owl.carousel.min.css";
import "owl.carousel/dist/assets/owl.theme.default.min.css";
import { useLanguage } from "../../context/LanguageContext";
import { resolveAssetUrl } from "../../services/api";

const TYPE_LABELS = {
  id: { partner: "Partner", content: "Penyedia Konten", client: "Klien" },
  en: { partner: "Partner", content: "Content Provider", client: "Client" },
};

const PartnersSection = ({ partners = [] }) => {
  const carouselRef = useRef(null);
  const { lang } = useLanguage();
  const visiblePartners = [...partners]
    .filter((item) => item.is_active)
    .sort(
      (a, b) =>
        Number(a.sort_order) - Number(b.sort_order) ||
        Number(a.id) - Number(b.id),
    );
  const carouselKey = visiblePartners.map((item) => item.id).join(",");

  useEffect(() => {
    const element = carouselRef.current;
    let disposed = false;

    if (!element || visiblePartners.length < 2) return undefined;

    const initializeCarousel = async () => {
      window.jQuery = window.$ = $;
      await import("owl.carousel");
      if (disposed || !$.fn.owlCarousel) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      $(element).owlCarousel({
        loop: visiblePartners.length > 1,
        margin: 24,
        nav: false,
        dots: false,
        autoplay: !prefersReducedMotion,
        autoplayTimeout: 2200,
        autoplaySpeed: 900,
        smartSpeed: 900,
        autoplayHoverPause: true,
        responsive: {
          0: { items: 2 },
          480: { items: 3 },
          768: { items: 4 },
          1024: { items: 5 },
          1280: { items: 6 },
        },
      });
    };

    initializeCarousel().catch((error) => {
      console.error("Unable to initialize partner logo carousel:", error);
    });

    return () => {
      disposed = true;
      const $carousel = $(element);
      if ($carousel.hasClass("owl-loaded"))
        $carousel.trigger("destroy.owl.carousel");
    };
  }, [carouselKey, visiblePartners.length]);

  if (visiblePartners.length === 0) return null;

  const labels = TYPE_LABELS[lang] || TYPE_LABELS.id;

  return (
    <section
      id="partners"
      className="overflow-hidden border-y border-gray-100 bg-gray-50/70 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 flex flex-col gap-2 text-center">
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">
            {lang === "en" ? "Our Network" : "Jaringan Kami"}
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            {lang === "en"
              ? "Partners, Content & Clients"
              : "Partner, Konten & Klien"}
          </h2>
        </div>

        <div
          ref={carouselRef}
          className="owl-carousel owl-theme partner-logo-carousel"
          aria-label={lang === "en" ? "Partner logos" : "Logo partner"}
        >
          {visiblePartners.map((item) => (
            <div key={item.id} className="partner-logo-item px-1 py-2">
              <div className="flex h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-gray-100 px-4 py-3 transition duration-200 hover:-translate-y-1">
                <img
                  src={resolveAssetUrl(item.logo_url)}
                  alt={item.name}
                  loading="lazy"
                  className="h-14 w-full object-contain"
                />
                {/* <span className="max-w-full truncate text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  {labels[item.type] || item.type}
                </span> */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnersSection;

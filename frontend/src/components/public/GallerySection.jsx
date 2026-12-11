import React, { useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { resolveAssetUrl } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

const GallerySection = ({ section, items = [] }) => {
  const { lang } = useLanguage();
  const images = useMemo(() => items.map((item) => ({
    src: resolveAssetUrl(item.image_url),
    alt: (lang === 'en' ? item.alt_en : item.alt_id) || item.alt_id || item.alt_en || 'JSN gallery'
  })).filter((image) => image.src), [items, lang]);

  const chunkSize = images.length / 2 >= 7
    ? (images.length % 2 === 0 ? images.length / 2 : (images.length - 1) / 2)
    : images.length;
  const rows = chunkSize > 0
    ? Array.from({ length: Math.ceil(images.length / chunkSize) }, (_, index) =>
      images.slice(index * chunkSize, (index + 1) * chunkSize))
    : [];
  if (!section || Number(section.is_active) !== 1) return null;
  const badge = (lang === 'en' ? section.badge_en : section.badge_id) || (lang === 'en' ? 'Gallery' : 'Galeri');
  const title = (lang === 'en' ? section?.title_en : section?.title_id) || (lang === 'en' ? 'Gallery' : 'Galeri');
  const subtitle = (lang === 'en' ? section?.description_en : section?.description_id) || '';

  return (
    <section id="gallery" className="overflow-hidden bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <span className="inline-block rounded-full bg-brand-100 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1b5ca2]">
          {badge}
        </span>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-base text-gray-600">{subtitle}</p>
      </div>

      <div id="section-gallery" className="gallery-tracks mt-10 space-y-4">
        {rows.map((row, rowIndex) => (
          <Swiper
            key={rowIndex}
            modules={[Autoplay]}
            slidesPerView="auto"
            spaceBetween={16}
            loop={row.length > 1}
            speed={10000}
            loopAdditionalSlides={row.length}
            autoplay={{ delay: 0, disableOnInteraction: false, reverseDirection: rowIndex % 2 === 0 }}
            allowTouchMove
            className="gallery-swiper"
          >
            {row.map((image, index) => (
              <SwiperSlide key={`${rowIndex}-${image.src}-${index}`} className="!w-[240px] sm:!w-[320px] lg:!w-[380px]">
                <div className="group relative h-40 overflow-hidden rounded-2xl bg-gray-100 shadow-soft sm:h-52 lg:h-60">
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-70" />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        ))}
      </div>
    </section>
  );
};

export default GallerySection;

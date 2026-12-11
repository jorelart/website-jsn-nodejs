import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import HeroSection from "../components/public/HeroSection";
import AboutSection from "../components/public/AboutSection";
import BusinessPillarsSection from "../components/public/BusinessPillarsSection";
import ReportsSection from "../components/public/ReportsSection";
import CoverageAreaSection from "../components/public/CoverageAreaSection";
import MediaActivitiesSection from "../components/public/MediaActivitiesSection";
import GallerySection from "../components/public/GallerySection";
import PartnersSection from "../components/public/PartnersSection";
import MultiStepLeadForm from "../components/public/MultiStepLeadForm";
import ArticleDetailModal from "../components/public/ArticleDetailModal";

const LandingPage = () => {
  const {
    settings,
    services = [],
    reports = [],
    articles = [],
    heroSlides = [],
    coveragePoints = [],
    partners = [],
    gallerySection,
    galleryItems = [],
    loading,
    openContactModal,
    selectedLeadPillar,
  } = useOutletContext() || {};

  const [selectedArticleId, setSelectedArticleId] = useState(null);
  const selectedArticle =
    articles.find(
      (article) => String(article.id) === String(selectedArticleId),
    ) || null;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-36">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#227fc0]" />
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Loading Corporate Portal...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <HeroSection
        settings={settings}
        slides={heroSlides}
        onOpenContactModal={() => openContactModal("Enterprise")}
      />

      <AboutSection settings={settings} />

      <BusinessPillarsSection
        services={services}
        onSelectPillarForLead={(pillar) => openContactModal(pillar)}
      />

      {/* <ReportsSection reports={reports} /> */}

      {/* OPERATIONAL & COVERAGE AREA (amCharts 5 Interactive Map) - Positioned before Media & Activities */}
      <CoverageAreaSection
        points={coveragePoints}
        onInquireCity={(pillar) => openContactModal(pillar)}
      />

      <MediaActivitiesSection
        articles={articles}
        onOpenArticle={(article) => setSelectedArticleId(article.id)}
      />

      <GallerySection section={gallerySection} items={galleryItems} />

      <PartnersSection partners={partners} />

      <MultiStepLeadForm
        services={services}
        defaultPillar={selectedLeadPillar}
        isModal={false}
      />

      {selectedArticle && (
        <ArticleDetailModal
          article={selectedArticle}
          onClose={() => setSelectedArticleId(null)}
        />
      )}
    </>
  );
};

export default LandingPage;

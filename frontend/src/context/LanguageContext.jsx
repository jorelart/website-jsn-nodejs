import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";

const DICTIONARY = {
  id: {
    // Loader
    loaderTitle: "Menyiapkan Portal Infrastruktur Digital...",
    loaderSub: "Menghubungkan Jaringan Fiber & Data Korporasi",

    // Navbar & Mega Menu
    navHome: "Beranda",
    navAbout: "Tentang Kami",
    navBusiness: "Bisnis",
    navInvestor: "Laporan",
    navCoverage: "Jangkauan",
    navMedia: "Media",
    navContact: "Hubungi Kami",
    navSubBrand: "Infrastruktur Digital & Fiber",
    navAdmin: "CMS",

    megaBusinessBadge: "Pilar Bisnis Kami",
    megaBusinessTitle: "Konektivitas End-to-End & Infrastruktur ICT",
    megaBusinessDesc:
      "Solusi jaringan fiber optik dedicated, broadband komersial, dan distribusi media 4K berskala nasional.",
    megaBusinessExplore: "Lihat Semua Solusi",
    megaBusinessConsult: "Konsultasi",
    megaViewPillar: "Lihat Pilar",

    megaInvestorBadge: "Tata Kelola Perusahaan",
    megaInvestorTitle: "Transparansi & Laporan Korporat",
    megaInvestorDesc:
      "Unduh laporan tahunan, laporan keuangan konsolidasian, serta laporan keberlanjutan (ESG) resmi perseroan dalam format PDF.",
    megaInvestorCenter: "Ke Pusat Laporan",
    megaInvestorLatest: "Dokumen Korporat Terbaru (PDF)",
    megaInvestorViewAll: "Semua Laporan",
    megaDownload: "Unduh",

    megaMediaBadge: "Ruang Media & Aktivitas Korporasi",
    megaMediaTitle: "Siaran Pers & Pembaruan Berita Terbaru",
    megaMediaViewAll: "Lihat Semua Siaran Pers",
    megaMediaEmpty: "Belum ada rilis berita terbaru.",
    megaReadArticle: "Baca Artikel",

    // Hero
    heroTrust1: "Jaringan Inti Tersertifikasi ISO 27001",
    heroTrust2: "Pemantauan Proaktif AI-NOC 24/7",

    // About
    aboutBadgePrefix: "Tentang",
    aboutHl1Title: "Jejak Fiber Nasional",
    aboutHl1Desc:
      "Jaringan tulang punggung serat optik antarkota yang menghubungkan pusat bisnis, kawasan industri, dan pemukiman modern.",
    aboutHl2Title: "Ekosistem ICT Kelas Korporasi",
    aboutHl2Desc:
      "Integrasi menyeluruh mulai dari konektivitas dedicated, cloud interconnect, hingga keamanan siber terkelola.",
    aboutHl3Title: "Tata Kelola Perusahaan Baik",
    aboutHl3Desc:
      "Standar transparansi, kepatuhan regulasi telekomunikasi, dan keberlanjutan ESG kelas perusahaan nasional.",

    // Business Pillars
    pillarsBadge: "Jelajahi Bisnis Kami",
    pillarsTitle: "Tiga Pilar Utama Penggerak Transformasi Digital",
    pillarsSubtitle:
      "Solusi konektivitas dan infrastruktur terintegrasi yang dirancang untuk memenuhi skala korporasi, pelaku usaha komersial, hingga ekosistem hiburan rumah tangga.",
    pillarsLearnMore: "Pelajari Detail",
    pillarsInquire: "Ajukan Layanan",
    pillarsModalBadge: "Pilar Bisnis",
    pillarsModalCapabilities: "Kapabilitas & Solusi Utama",
    pillarsModalClose: "Tutup",
    pillarsModalRegisterPrefix: "Daftar Solusi",

    // Reports
    reportsBadge: "Tata Kelola & Keterbukaan Informasi",
    reportsTitle: "Laporan & Pengumuman",
    reportsSubtitle:
      "Akses transparan terhadap laporan tahunan, laporan keuangan konsolidasian, dan laporan keberlanjutan resmi perseroan dalam format PDF.",
    reportsAll: "Semua",
    reportsEmpty: "Belum ada dokumen pada kategori ini.",
    reportsDownload: "Unduh PDF",

    // Coverage Map
    coverageBadge: "AREA OPERASIONAL & JANGKAUAN",
    coverageTitle: "Tulang Punggung Fiber Nasional & Distribusi POP",
    coverageSubtitle:
      "Jelajahi titik Point of Presence (POP), jaringan Metro-Ethernet, dan sebaran homepass aktif kami di berbagai koridor ekonomi utama Indonesia.",
    coverageLegendPop: "POP Aktif / Simpul Metro",
    coverageLegendProv: "Provinsi Terjangkau",
    coverageNodesLabel: "Simpul POP:",
    coverageHomepasses: "Homepass FTTH & Komersial",
    coverageBackbone: "Kapasitas Backbone & Ring",
    coverageProfile: "Profil Infrastruktur Regional",
    coverageCtaPrefix: "Ajukan Konektivitas di",
    coverageEmpty:
      "Pilih titik kota pada peta untuk melihat kapasitas jaringan regional.",

    // Media & News
    mediaBadge: "Media & Aktivitas",
    mediaTitle: "Berita & Aktivitas Terbaru",
    mediaSubtitle:
      "Ikuti perkembangan ekspansi infrastruktur jaringan, peluncuran inovasi layanan korporasi, serta inisiatif keberlanjutan terbaru kami.",
    mediaViewAll: "Lihat Semua Siaran Pers",
    mediaReadRelease: "Baca Selengkapnya",
    mediaEmpty: "Belum ada artikel berita yang dipublikasikan.",

    newsBannerBadge: "Ruang Media Korporat",
    newsBannerTitle: "Berita, Siaran Pers & Aktivitas Perusahaan",
    newsBannerDesc:
      "Pusat informasi resmi seputar ekspansi infrastruktur jaringan, inovasi teknologi enterprise, aksi korporasi, dan inisiatif keberlanjutan perusahaan.",
    newsSearchPlaceholder: "Cari siaran pers...",
    newsEmptySearch: "Tidak ada berita yang sesuai dengan pencarian Anda.",
    newsNotFoundTitle: "Artikel Tidak Ditemukan",
    newsNotFoundDesc:
      "Siaran pers atau berita yang Anda cari tidak tersedia atau telah dihapus.",
    newsBackAll: "Kembali ke Semua Siaran Pers",
    newsRelatedTitle: "Siaran Pers Lainnya",

    // Multi-Step Lead Form
    formBadge: "Registrasi Layanan & Kemitraan",
    formHeading: "Siap Mengakselerasi Konektivitas Perusahaan Anda?",
    formSubheading:
      "Daftarkan kebutuhan konektivitas dedicated, solusi cloud, atau peluang kemitraan strategis Anda melalui formulir interaktif dua langkah di samping.",
    formWhyTitle: "Mengapa Bermitra dengan Jaringan Kami?",
    formWhy1: "Konsultasi arsitektur jaringan & survei lokasi gratis",
    formWhy2: "Jaminan SLA hingga 99.95% dengan jalur fiber redundan",
    formWhy3: "Dukungan teknis korporasi 24/7 oleh tim NOC tersertifikasi",

    step1Label: "Info Perusahaan",
    step2Label: "Profil PIC",
    step3Label: "Selesai",

    formCatLabel: "Kategori Permohonan",
    typeService: "Registrasi Layanan",
    typePartner: "Kemitraan Strategis",
    typeGeneral: "Pertanyaan Umum",

    formCompanyLabel: "Nama Perusahaan / Institusi",
    formCompanyPh: "Contoh: PT Nusantara Logistik Terpadu",
    formIndustryLabel: "Sektor Industri",
    formIndustryPh: "Contoh: Perbankan, Manufaktur, Perhotelan",
    formSizeLabel: "Skala Perusahaan",
    formPillarLabel: "Pilar Layanan yang Diminati",
    formAddressLabel: "Alamat Lokasi Instalasi / Kantor Pusat",
    formAddressPh:
      "Alamat lengkap gedung, kawasan industri, atau kota operasional...",
    formNextBtn: "Lanjut ke Profil PIC",

    formPicName: "Nama Lengkap PIC",
    formPicNamePh: "Nama penanggung jawab",
    formPicRole: "Jabatan / Divisi",
    formPicRolePh: "Contoh: IT Manager / Procurement",
    formPicEmail: "Email Korporat",
    formPicPhone: "Nomor Telepon / WhatsApp",
    formBandwidth: "Estimasi Kebutuhan Kapasitas / Solusi",
    formNotes: "Catatan Tambahan / Spesifikasi Teknis",
    formNotesPh:
      "Tuliskan jumlah cabang, kebutuhan SLA khusus, atau jadwal konsultasi...",
    formBackBtn: "Kembali",
    formSubmitBtn: "Kirim Pendaftaran",
    formSubmitting: "Mengirim Permohonan...",

    formErrStep1Company: "Nama perusahaan / institusi wajib diisi.",
    formErrStep1Industry: "Sektor industri perusahaan wajib diisi.",
    formErrStep2Required:
      "Nama lengkap PIC, email korporat, dan nomor telepon wajib diisi.",

    formSuccessTitle: "Permohonan Berhasil Terkirim!",
    formSuccessDesc:
      "Data perusahaan dan profil kebutuhan Anda telah tersimpan di sistem kami. Tim Enterprise Account Executive kami akan segera menghubungi Anda.",
    formSummaryTitle: "Ringkasan Registrasi:",
    formSummaryCompany: "Perusahaan",
    formSummaryPillar: "Pilar Layanan",
    formSendAnother: "Kirim Permohonan Lain",
    formDoneClose: "Selesai & Tutup",

    // Footer & Cookie
    footerColCompany: "Perusahaan",
    footerAbout: "Tentang Kami",
    footerGcg: "Kepemimpinan & GCG",
    footerMap: "Peta Area Jangkauan",
    footerEsg: "Keberlanjutan (ESG)",
    footerColBusiness: "Bisnis Kami",
    footerEnterprise: "Solusi Enterprise",
    footerCommercial: "Broadband Komersial",
    footerMedia: "Media & IPTV",
    footerPartner: "Program Kemitraan",
    footerColGov: "Tata Kelola",
    footerAnnual: "Laporan Tahunan",
    footerFinancial: "Laporan Keuangan",
    footerDisclosures: "Keterbukaan Informasi",
    footerEsgPub: "Publikasi ESG",
    footerColConnect: "Hubungi",
    footerPress: "Siaran Pers",
    footerSales: "Kontak Sales",
    footerNoc: "Helpdesk NOC 24/7",
    footerAdmin: "Login Admin CMS",
    footerPrivacy: "Kebijakan Privasi",
    footerTerms: "Syarat Layanan",
    footerSecurity: "Kebijakan Keamanan Informasi",

    cookieTitle: "Kami Menghargai Privasi Digital Anda. ",
    cookieDesc:
      "Situs ini menggunakan cookie esensial dan analitik untuk memastikan pengalaman penelusuran terbaik sesuai standar perlindungan data pelanggan telekomunikasi.",
    cookieEssential: "Hanya Esensial",
    cookieAcceptAll: "Terima Semua Cookie",
  },

  en: {
    // Loader
    loaderTitle: "Initializing Digital Infrastructure Portal...",
    loaderSub: "Connecting Nationwide Fiber Network & Corporate Data",

    // Navbar & Mega Menu
    navHome: "Home",
    navAbout: "About",
    navBusiness: "Business",
    navInvestor: "Reports",
    navCoverage: "Coverage",
    navMedia: "Media",
    navContact: "Contact Us",
    navSubBrand: "Digital & Fiber Infrastructure",
    navAdmin: "CMS",

    megaBusinessBadge: "Our Business Pillars",
    megaBusinessTitle: "End-to-End Connectivity & ICT Infrastructure",
    megaBusinessDesc:
      "Dedicated fiber optic networks, commercial broadband, and nationwide 4K media distribution solutions.",
    megaBusinessExplore: "Explore All Solutions",
    megaBusinessConsult: "Consult Now",
    megaViewPillar: "View Pillar",

    megaInvestorBadge: "Corporate Governance",
    megaInvestorTitle: "Transparency & Corporate Reports",
    megaInvestorDesc:
      "Download our official annual reports, consolidated financial statements, and sustainability (ESG) disclosures in PDF format.",
    megaInvestorCenter: "Go to Report Center",
    megaInvestorLatest: "Latest Corporate Documents (PDF)",
    megaInvestorViewAll: "View All Reports",
    megaDownload: "Download",

    megaMediaBadge: "Media Room & Corporate Activities",
    megaMediaTitle: "Latest Activity Releases & News Updates",
    megaMediaViewAll: "View All Activity Releases",
    megaMediaEmpty: "No recent activity releases published yet.",
    megaReadArticle: "Read Article",

    // Hero
    heroTrust1: "ISO 27001 Certified Core Backbone",
    heroTrust2: "24/7 Proactive AI-NOC Monitoring",

    // About
    aboutBadgePrefix: "About",
    aboutHl1Title: "Nationwide Fiber Footprint",
    aboutHl1Desc:
      "Intercity fiber optic backbone connecting central business districts, industrial corridors, and modern residential communities.",
    aboutHl2Title: "Enterprise-Grade ICT Ecosystem",
    aboutHl2Desc:
      "Seamless end-to-end integration spanning dedicated connectivity, cloud direct interconnect, and managed cybersecurity.",
    aboutHl3Title: "Good Corporate Governance",
    aboutHl3Desc:
      "High standards of corporate transparency, telecom regulatory compliance, and sustainable ESG operations.",

    // Business Pillars
    pillarsBadge: "Explore Our Business",
    pillarsTitle: "Three Core Pillars Driving Digital Transformation",
    pillarsSubtitle:
      "Integrated connectivity and digital infrastructure engineered for large enterprises, commercial businesses, and household entertainment ecosystems.",
    pillarsLearnMore: "Learn More",
    pillarsInquire: "Inquire Now",
    pillarsModalBadge: "Business Pillar",
    pillarsModalCapabilities: "Key Capabilities & Solutions",
    pillarsModalClose: "Close",
    pillarsModalRegisterPrefix: "Register for",

    // Reports
    reportsBadge: "Corporate Governance & Disclosures",
    reportsTitle: "Report & Announcement",
    reportsSubtitle:
      "Transparent access to our annual reports, consolidated financial statements, and official sustainability reports in PDF format.",
    reportsAll: "All",
    reportsEmpty: "No documents available in this category yet.",
    reportsDownload: "Download",

    // Coverage Map
    coverageBadge: "OPERATIONAL & COVERAGE AREA",
    coverageTitle: "Nationwide Fiber Backbone & POP Distribution",
    coverageSubtitle:
      "Explore our active Points of Presence (POP), Metro-Ethernet rings, and fiber homepass distribution across Indonesia’s key economic corridors.",
    coverageLegendPop: "Active POP / Metro Node",
    coverageLegendProv: "Covered Province",
    coverageNodesLabel: "POP Nodes:",
    coverageHomepasses: "FTTH & Commercial Homepasses",
    coverageBackbone: "Backbone Capacity & Ring",
    coverageProfile: "Regional Infrastructure Profile",
    coverageCtaPrefix: "Request Connectivity in",
    coverageEmpty:
      "Select a city marker on the map to inspect regional network capacity.",

    // Media & News
    mediaBadge: "Media & Activities",
    mediaTitle: "Latest News & Activity Updates",
    mediaSubtitle:
      "Stay updated with our latest fiber network expansions, enterprise ICT product launches, and corporate sustainability initiatives.",
    mediaViewAll: "View All Activity Releases",
    mediaReadRelease: "Read Release",
    mediaEmpty: "No news articles have been published yet.",

    newsBannerBadge: "Corporate Media Room",
    newsBannerTitle: "News, Press Releases & Corporate Activities",
    newsBannerDesc:
      "Official updates covering optical network expansions, enterprise technology innovations, corporate actions, and ESG initiatives.",
    newsSearchPlaceholder: "Search press releases...",
    newsEmptySearch: "No articles matched your search query.",
    newsNotFoundTitle: "Article Not Found",
    newsNotFoundDesc:
      "The article you are looking for is unavailable or has been removed.",
    newsBackAll: "Back to All Activity Releases",
    newsRelatedTitle: "Other Activity Releases",

    // Multi-Step Lead Form
    formBadge: "Service & Partnership Registration",
    formHeading: "Ready to Accelerate Your Corporate Connectivity?",
    formSubheading:
      "Register your dedicated connectivity requirements, cloud architecture needs, or strategic partnership inquiry using our two-step interactive form.",
    formWhyTitle: "Why Partner With Our Network?",
    formWhy1: "Complimentary network architecture consultation & site survey",
    formWhy2: "Up to 99.95% SLA uptime backed by redundant fiber rings",
    formWhy3: "24/7 enterprise support by certified NOC engineers",

    step1Label: "Company Info",
    step2Label: "Participant & Profile",
    step3Label: "Completed",

    formCatLabel: "Inquiry Category",
    typeService: "Service Registration",
    typePartner: "Strategic Partnership",
    typeGeneral: "General Inquiry",

    formCompanyLabel: "Company / Institution Name",
    formCompanyPh: "e.g. PT Nusantara Integrated Logistics",
    formIndustryLabel: "Industry Sector",
    formIndustryPh: "e.g. Banking, Manufacturing, Hospitality",
    formSizeLabel: "Company Size",
    formPillarLabel: "Interested Business Pillar",
    formAddressLabel: "Installation / Headquarters Address",
    formAddressPh: "Building name, industrial estate, or operational city...",
    formNextBtn: "Continue to PIC Profile",

    formPicName: "PIC Full Name",
    formPicNamePh: "Authorized contact person",
    formPicRole: "Job Title / Department",
    formPicRolePh: "e.g. IT Manager / Procurement",
    formPicEmail: "Corporate Email",
    formPicPhone: "Phone / WhatsApp Number",
    formBandwidth: "Estimated Capacity / Solution Scope",
    formNotes: "Additional Notes / Technical Specifications",
    formNotesPh:
      "Number of branch sites, custom SLA requirements, or preferred schedule...",
    formBackBtn: "Back",
    formSubmitBtn: "Submit Registration",
    formSubmitting: "Submitting Request...",

    formErrStep1Company: "Company / institution name is required.",
    formErrStep1Industry: "Industry sector is required.",
    formErrStep2Required:
      "PIC full name, corporate email, and phone number are required.",

    formSuccessTitle: "Request Successfully Submitted!",
    formSuccessDesc:
      "Your company profile and technical requirements have been recorded. Our Enterprise Account Executive team will contact you shortly.",
    formSummaryTitle: "Registration Summary:",
    formSummaryCompany: "Company",
    formSummaryPillar: "Business Pillar",
    formSendAnother: "Submit Another Request",
    formDoneClose: "Done & Close",

    // Footer & Cookie
    footerColCompany: "Company",
    footerAbout: "About Us",
    footerGcg: "Leadership & GCG",
    footerMap: "Coverage Area Map",
    footerEsg: "Sustainability (ESG)",
    footerColBusiness: "Our Business",
    footerEnterprise: "Enterprise Solutions",
    footerCommercial: "Commercial Broadband",
    footerMedia: "Media & IPTV",
    footerPartner: "Partner Program",
    footerColGov: "Governance",
    footerAnnual: "Annual Reports",
    footerFinancial: "Financial Statements",
    footerDisclosures: "Corporate Disclosures",
    footerEsgPub: "ESG Publications",
    footerColConnect: "Connect",
    footerPress: "Press Releases",
    footerSales: "Contact Sales",
    footerNoc: "24/7 NOC Helpdesk",
    footerAdmin: "Admin CMS Login",
    footerPrivacy: "Privacy Policy",
    footerTerms: "Terms of Service",
    footerSecurity: "Information Security Policy",

    cookieTitle: "We Value Your Digital Privacy. ",
    cookieDesc:
      "This website uses essential and analytical cookies to ensure an optimal browsing experience in compliance with telecommunications data protection standards.",
    cookieEssential: "Essential Only",
    cookieAcceptAll: "Accept All Cookies",
  },
};

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const lang =
    location.pathname === "/en" || location.pathname.startsWith("/en/")
      ? "en"
      : "id";

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (nextLang) => {
    if (nextLang !== "id" && nextLang !== "en") return;
    const pathWithoutEnglishPrefix =
      location.pathname.replace(/^\/en(?=\/|$)/, "") || "/";
    const nextPath =
      nextLang === "en"
        ? `/en${pathWithoutEnglishPrefix === "/" ? "" : pathWithoutEnglishPrefix}`
        : pathWithoutEnglishPrefix;
    if (nextLang !== lang)
      navigate(`${nextPath}${location.search}${location.hash}`, { preventScrollReset: true });
  };

  const toggleLang = () => {
    setLang(lang === "id" ? "en" : "id");
  };

  const t = useCallback(
    (key) => {
      return DICTIONARY[lang]?.[key] ?? DICTIONARY.id[key] ?? key;
    },
    [lang],
  );

  // Pick localized field from DB record (e.g. pick(slide, 'title') -> title_en when lang === 'en' if non-empty)
  const pick = useCallback(
    (record, field) => {
      if (!record) return "";
      if (lang === "en") {
        const enVal = record[`${field}_en`];
        if (Array.isArray(enVal)) {
          if (enVal.length > 0) return enVal;
        } else if (
          enVal !== null &&
          enVal !== undefined &&
          String(enVal).trim() !== ""
        ) {
          return enVal;
        }
      }
      return record[field] ?? "";
    },
    [lang],
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

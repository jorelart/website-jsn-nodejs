-- ============================================================================
-- JSN TELECOM / ISP CORPORATE WEB CMS - MYSQL SCHEMA & BILINGUAL (ID/EN) SEEDER
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `jsn_telco_cms`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `jsn_telco_cms`;

-- 1. Tabel Admin CMS
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'superadmin',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabel Site Settings, KPI Stats & About Showcase Card Configuration (Bilingual ID/EN)
CREATE TABLE IF NOT EXISTS `site_settings` (
  `id` INT PRIMARY KEY DEFAULT 1,
  `company_name` VARCHAR(150) NOT NULL,
  `logo_light_url` VARCHAR(255) DEFAULT NULL,
  `logo_dark_url` VARCHAR(255) DEFAULT NULL,
  `favicon_url` VARCHAR(255) DEFAULT NULL,
  `meta_title` VARCHAR(255) DEFAULT NULL,
  `meta_description` TEXT DEFAULT NULL,
  `meta_keywords` TEXT DEFAULT NULL,
  `robots_txt` MEDIUMTEXT DEFAULT NULL,
  `ads_txt` MEDIUMTEXT DEFAULT NULL,
  `company_tagline` VARCHAR(255) DEFAULT NULL,
  `company_tagline_en` VARCHAR(255) DEFAULT NULL,
  `hero_badge` VARCHAR(150) DEFAULT 'Infrastruktur Konektivitas & Digital Terdepan',
  `hero_title` VARCHAR(255) NOT NULL,
  `hero_subtitle` TEXT NOT NULL,
  `hero_cta_primary` VARCHAR(80) DEFAULT 'Kenali Kami',
  `hero_cta_secondary` VARCHAR(80) DEFAULT 'Hubungi Kami',
  `hero_cta_secondary_en` VARCHAR(80) DEFAULT 'Contact Us',
  `hero_image_url` VARCHAR(255) DEFAULT NULL,
  `stat_1_value` VARCHAR(50) DEFAULT '5M+',
  `stat_1_label` VARCHAR(100) DEFAULT 'Jangkauan Homepass Nasional',
  `stat_1_label_en` VARCHAR(100) DEFAULT 'Homepasses Nationwide',
  `stat_2_value` VARCHAR(50) DEFAULT '3',
  `stat_2_label` VARCHAR(100) DEFAULT 'Pilar Bisnis Utama',
  `stat_2_label_en` VARCHAR(100) DEFAULT 'Pillars of Business',
  `stat_3_value` VARCHAR(50) DEFAULT '99.95%',
  `stat_3_label` VARCHAR(100) DEFAULT 'SLA Jaringan Tulang Punggung',
  `stat_3_label_en` VARCHAR(100) DEFAULT 'Backbone SLA Uptime',
  `stat_4_value` VARCHAR(50) DEFAULT '48+',
  `stat_4_label` VARCHAR(100) DEFAULT 'Kota Cakupan Fiber Metro',
  `stat_4_label_en` VARCHAR(100) DEFAULT 'Cities & Metro Coverage',
  `about_title` VARCHAR(255) DEFAULT NULL,
  `about_title_en` VARCHAR(255) DEFAULT NULL,
  `about_summary` TEXT DEFAULT NULL,
  `about_summary_en` TEXT DEFAULT NULL,
  `about_button_text` VARCHAR(80) DEFAULT 'Jelajahi Jaringan Kami',
  `about_button_text_en` VARCHAR(80) DEFAULT 'Explore Coverage Network',
  `about_button_link` VARCHAR(255) DEFAULT '/#coverage',
  `about_image_url` VARCHAR(255) DEFAULT NULL,
  `footer_address` TEXT NOT NULL,
  `footer_email` VARCHAR(150) NOT NULL,
  `footer_phone` VARCHAR(80) NOT NULL,
  `footer_copyright` VARCHAR(255) NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabel Business Pillars (Bilingual ID/EN)
CREATE TABLE IF NOT EXISTS `business_pillars` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(150) NOT NULL,
  `title_en` VARCHAR(150) DEFAULT NULL,
  `slug` VARCHAR(150) NOT NULL UNIQUE,
  `icon` VARCHAR(50) NOT NULL DEFAULT 'Building2',
  `short_description` TEXT NOT NULL,
  `short_description_en` TEXT DEFAULT NULL,
  `full_description` TEXT DEFAULT NULL,
  `full_description_en` TEXT DEFAULT NULL,
  `features` JSON DEFAULT NULL,
  `features_en` JSON DEFAULT NULL,
  `detail_url` VARCHAR(255) DEFAULT '#register',
  `sort_order` INT DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabel Corporate Reports & Announcements (Bilingual ID/EN)
CREATE TABLE IF NOT EXISTS `corporate_reports` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `title_en` VARCHAR(200) DEFAULT NULL,
  `category` ENUM('Annual Report', 'Financial Statement', 'Sustainability Report', 'Public Expose', 'Announcement') DEFAULT 'Annual Report',
  `year` VARCHAR(10) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `description_en` TEXT DEFAULT NULL,
  `file_url` VARCHAR(255) NOT NULL,
  `file_size` VARCHAR(50) DEFAULT '2.5 MB',
  `published_date` DATE DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tabel Media & Activities (News & Press Releases - Bilingual ID/EN)
CREATE TABLE IF NOT EXISTS `articles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `title_en` VARCHAR(255) DEFAULT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `category` VARCHAR(100) NOT NULL DEFAULT 'Press Release',
  `excerpt` TEXT NOT NULL,
  `excerpt_en` TEXT DEFAULT NULL,
  `content` LONGTEXT NOT NULL,
  `content_en` LONGTEXT DEFAULT NULL,
  `thumbnail_url` VARCHAR(255) DEFAULT NULL,
  `author` VARCHAR(100) DEFAULT 'Corporate Communications',
  `published_at` DATE NOT NULL,
  `is_published` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tabel Leads & Interactive Multi-Step Form Submissions
CREATE TABLE IF NOT EXISTS `leads` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `submission_type` ENUM('Service Registration', 'Partnership', 'General Inquiry') DEFAULT 'Service Registration',
  `company_name` VARCHAR(200) NOT NULL,
  `industry` VARCHAR(120) DEFAULT NULL,
  `company_size` VARCHAR(80) DEFAULT NULL,
  `company_address` TEXT DEFAULT NULL,
  `pic_name` VARCHAR(150) NOT NULL,
  `pic_role` VARCHAR(120) DEFAULT NULL,
  `pic_email` VARCHAR(150) NOT NULL,
  `pic_phone` VARCHAR(50) NOT NULL,
  `interested_pillar` VARCHAR(100) DEFAULT 'Enterprise',
  `estimated_bandwidth` VARCHAR(100) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `status` ENUM('New', 'Contacted', 'Qualified', 'Closed') DEFAULT 'New',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Tabel Hero Slides (Full-Bleed Auto-Slide Hero Section - Bilingual ID/EN)
CREATE TABLE IF NOT EXISTS `hero_slides` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `badge` VARCHAR(150) DEFAULT NULL,
  `badge_en` VARCHAR(150) DEFAULT NULL,
  `title` VARCHAR(255) NOT NULL,
  `title_en` VARCHAR(255) DEFAULT NULL,
  `subtitle` TEXT NOT NULL,
  `subtitle_en` TEXT DEFAULT NULL,
  `cta_primary_text` VARCHAR(80) DEFAULT 'Jelajahi Layanan',
  `cta_primary_text_en` VARCHAR(80) DEFAULT 'Explore Our Business',
  `cta_primary_link` VARCHAR(255) DEFAULT '/#business',
  `image_url` VARCHAR(255) NOT NULL,
  `sort_order` INT DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Tabel Coverage Points (Operational & Coverage Area - Bilingual ID/EN)
CREATE TABLE IF NOT EXISTS `coverage_points` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `city_name` VARCHAR(120) NOT NULL,
  `province` VARCHAR(120) NOT NULL,
  `latitude` DECIMAL(10, 6) NOT NULL,
  `longitude` DECIMAL(10, 6) NOT NULL,
  `homepasses` VARCHAR(80) NOT NULL DEFAULT '100,000+',
  `backbone_capacity` VARCHAR(100) DEFAULT '400 Gbps DWDM',
  `status` ENUM('Active', 'Expanding', 'Planned') DEFAULT 'Active',
  `description` TEXT DEFAULT NULL,
  `description_en` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Partners, content providers, and clients with ordered logo display
CREATE TABLE IF NOT EXISTS `partners` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(180) NOT NULL,
  `type` ENUM('partner', 'content', 'client') NOT NULL DEFAULT 'partner',
  `logo_url` VARCHAR(255) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_partners_display` (`is_active`, `sort_order`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Gallery section configuration and image items
CREATE TABLE IF NOT EXISTS `gallery_section_settings` (
  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `badge_id` VARCHAR(100) NOT NULL DEFAULT 'Galeri',
  `badge_en` VARCHAR(100) NOT NULL DEFAULT 'Gallery',
  `title_id` VARCHAR(255) NOT NULL DEFAULT 'Galeri',
  `title_en` VARCHAR(255) NOT NULL DEFAULT 'Gallery',
  `description_id` TEXT DEFAULT NULL,
  `description_en` TEXT DEFAULT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `image_url` VARCHAR(255) NOT NULL,
  `alt_id` VARCHAR(255) DEFAULT NULL,
  `alt_en` VARCHAR(255) DEFAULT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_gallery_display` (`is_active`, `sort_order`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `article_translations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `article_id` INT NOT NULL,
  `locale` ENUM('id', 'en') NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'Press Release',
  `excerpt` TEXT NOT NULL,
  `content` LONGTEXT NOT NULL,
  `thumbnail_url` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_article_translation_locale` (`article_id`, `locale`),
  UNIQUE KEY `uq_article_translation_slug` (`locale`, `slug`),
  CONSTRAINT `fk_article_translation_article` FOREIGN KEY (`article_id`) REFERENCES `articles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hero_slide_translations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `hero_slide_id` INT NOT NULL,
  `locale` ENUM('id', 'en') NOT NULL,
  `badge` VARCHAR(150) DEFAULT NULL,
  `title` VARCHAR(255) NOT NULL,
  `subtitle` TEXT NOT NULL,
  `cta_primary_text` VARCHAR(80) DEFAULT NULL,
  `cta_primary_link` VARCHAR(255) DEFAULT NULL,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_hero_slide_translation_locale` (`hero_slide_id`, `locale`),
  CONSTRAINT `fk_hero_slide_translation_slide` FOREIGN KEY (`hero_slide_id`) REFERENCES `hero_slides` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `business_pillar_translations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `business_pillar_id` INT NOT NULL,
  `locale` ENUM('id', 'en') NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(150) NOT NULL,
  `short_description` TEXT NOT NULL,
  `full_description` TEXT DEFAULT NULL,
  `features` JSON DEFAULT NULL,
  `detail_url` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_business_pillar_translation_locale` (`business_pillar_id`, `locale`),
  UNIQUE KEY `uq_business_pillar_translation_slug` (`locale`, `slug`),
  CONSTRAINT `fk_business_pillar_translation_pillar` FOREIGN KEY (`business_pillar_id`) REFERENCES `business_pillars` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SEEDER DATA AWAL BILINGUAL (BAHASA INDONESIA & ENGLISH)
-- Default Admin Login: admin@jsn.co.id / admin123
-- ============================================================================

INSERT INTO `admins` (`id`, `name`, `email`, `password_hash`, `role`)
VALUES (
  1,
  'Corporate Super Admin',
  'admin@jsn.co.id',
  '$2a$10$Qdz2dPzmjwSbkStuV6Ix2.ZiKCR5JtrzVKUnNUpO46Quo9MHqVQ1a',
  'superadmin'
)
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `password_hash` = VALUES(`password_hash`);

INSERT INTO `site_settings` (
  `id`, `company_name`, `company_tagline`, `company_tagline_en`,
  `hero_badge`, `hero_title`, `hero_subtitle`,
  `hero_cta_primary`, `hero_cta_secondary`, `hero_cta_secondary_en`, `hero_image_url`,
  `stat_1_value`, `stat_1_label`, `stat_1_label_en`,
  `stat_2_value`, `stat_2_label`, `stat_2_label_en`,
  `stat_3_value`, `stat_3_label`, `stat_3_label_en`,
  `stat_4_value`, `stat_4_label`, `stat_4_label_en`,
  `about_title`, `about_title_en`,
  `about_summary`, `about_summary_en`,
  `about_button_text`, `about_button_text_en`,
  `about_button_link`, `about_image_url`,
  `footer_address`, `footer_email`, `footer_phone`, `footer_copyright`
) VALUES (
  1,
  'PT JSN Telekomunikasi Tbk',
  'Memberdayakan Konektivitas Digital di Seluruh Nusantara',
  'Empowering Digital Connectivity Across Nusantara',
  'Infrastruktur Fiber Optik & Solusi ICT Korporasi Terdepan',
  'Mentransformasi Indonesia Melalui Konektivitas Digital Andal',
  'Kami mengoperasikan infrastruktur jaringan fiber optik berkapasitas tinggi, solusi ICT korporasi terintegrasi, dan layanan konektivitas cerdas untuk mengakselerasi pertumbuhan ekonomi digital Indonesia.',
  'Kenali Kami',
  'Hubungi Kami',
  'Contact Us',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80',
  '5M+',
  'Jangkauan Homepass Nasional',
  'Homepasses Nationwide',
  '3',
  'Pilar Bisnis Utama',
  'Pillars of Business',
  '99.95%',
  'SLA Jaringan Backbone',
  'Backbone SLA Uptime',
  '48+',
  'Kota Cakupan Fiber Metro',
  'Cities & Metro Coverage',
  'Membangun Tulang Punggung Digital untuk Pertumbuhan Berkelanjutan Indonesia',
  'Building the Digital Backbone for Indonesia''s Sustainable Growth',
  'Sebagai penyedia infrastruktur telekomunikasi dan layanan internet terkemuka di Indonesia, PT JSN Telekomunikasi Tbk berkomitmen menghadirkan jaringan tetap pita lebar (fixed broadband), Metro-Ethernet berkapasitas multi-terabit, dan solusi ICT digital berstandar global.',
  'As a leading telecommunications infrastructure and internet service provider in Indonesia, PT JSN Telekomunikasi Tbk is committed to delivering high-capacity fixed broadband, multi-terabit Metro-Ethernet, and global-standard enterprise ICT solutions.',
  'Jelajahi Peta Jaringan',
  'Explore Coverage Network',
  '/#coverage',
  'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1600&q=85',
  'Menara Digital Nusantara Lt. 28, Jl. Jend. Sudirman Kav. 52-53, SCBD, Jakarta Selatan 12190, Indonesia',
  'corporate.secretary@jsn.co.id',
  '+62 21 5088 9900',
  '© 2026 PT JSN Telekomunikasi Tbk. All Rights Reserved.'
);

INSERT INTO `business_pillars` (
  `id`, `title`, `title_en`, `slug`, `icon`,
  `short_description`, `short_description_en`,
  `full_description`, `full_description_en`,
  `features`, `features_en`, `detail_url`, `sort_order`, `is_active`
) VALUES
(
  1,
  'Enterprise',
  'Enterprise',
  'enterprise',
  'Building2',
  'Solusi konektivitas dedicated fiber, SD-WAN, Cloud Direct Connect, dan Managed Security berstandar SLA tinggi bagi korporasi besar, perbankan, dan instansi pemerintah.',
  'High-SLA dedicated fiber connectivity, Managed SD-WAN, Cloud Direct Connect, and Managed Security solutions tailored for large corporations, banking, and government institutions.',
  'Pilar Enterprise menghadirkan arsitektur jaringan end-to-end dengan redundansi berlapis, pemantauan SOC/NOC 24/7, serta interkoneksi langsung ke berbagai pusat data tier-III/IV dan penyedia cloud global.',
  'Our Enterprise pillar delivers end-to-end network architecture with multi-layered redundancy, 24/7 SOC/NOC monitoring, and direct interconnection to Tier-III/IV data centers and global cloud providers.',
  '["Dedicated Internet Access (1:1 SLA 99.95%)", "Managed SD-WAN & Backbone MPLS", "Interkoneksi Langsung Multi-Cloud", "Pemantauan Proaktif NOC 24/7 & Proteksi DDoS"]',
  '["Dedicated Internet Access (1:1 SLA 99.95%)", "Managed SD-WAN & MPLS Backbone", "Multi-Cloud Direct Interconnect", "24/7 Proactive NOC & DDoS Protection"]',
  '#register',
  1,
  1
),
(
  2,
  'Komersial (SME)',
  'Commercial',
  'commercial',
  'Wifi',
  'Konektivitas broadband berkecepatan tinggi, Managed Business Wi-Fi, dan solusi komunikasi terpadu untuk mendukung produktivitas SME, perhotelan, ritel, dan kawasan komersial.',
  'High-speed business broadband, Managed Wi-Fi, and unified communication solutions empowering SMEs, hospitality properties, retail chains, and modern commercial hubs.',
  'Dirancang khusus untuk ketangkasan bisnis menengah dan komersial modern, layanan Commercial menawarkan instalasi cepat, bandwidth simetris hingga 1 Gbps, serta portal analitik Wi-Fi pelanggan.',
  'Engineered for agile mid-market and commercial businesses, our Commercial suite provides rapid deployment, symmetrical fiber speeds up to 1 Gbps, and guest Wi-Fi analytics.',
  '["Fiber Bisnis Simetris Berkecepatan Tinggi", "Managed Wi-Fi Perhotelan & Ritel", "Cloud PBX & Unified SIP Trunking", "Prioritas Dukungan Teknis Bisnis"]',
  '["High-Speed Symmetrical Business Fiber", "Managed Hospitality & Retail Wi-Fi", "Cloud PBX & Unified SIP Trunking", "Dedicated Business Support Priority"]',
  '#register',
  2,
  1
),
(
  3,
  'Media & Hiburan',
  'Media & Entertainment',
  'media',
  'Tv',
  'Ekosistem distribusi konten hiburan 4K IPTV, solusi in-room entertainment korporasi, serta platform media digital terintegrasi yang menjangkau jutaan rumah tangga.',
  '4K IPTV entertainment distribution ecosystem, corporate hospitality in-room TV platforms, and integrated digital media networks reaching millions of households.',
  'Pilar Media menggabungkan kekuatan infrastruktur distribusi fiber dengan platform OTT dan televisi interaktif berkualitas tinggi untuk perumahan modern, apartemen, serta jaringan perhotelan nasional.',
  'Our Media pillar combines reliable fiber content delivery infrastructure with interactive 4K OTT and IPTV platforms for modern residential estates, apartments, and nationwide hotel chains.',
  '["IPTV Interaktif 4K UHD & Agregasi OTT", "Hiburan Pintar Kamar Hotel (Hospitality TV)", "Jaringan Media Digital Rumah Tangga Terarah", "Content Delivery Network (CDN) Latensi Rendah"]',
  '["4K UHD Interactive IPTV & OTT Aggregation", "Hospitality In-Room Smart Entertainment", "Targeted Digital Household Media Network", "Low-Latency Content Delivery Network (CDN)"]',
  '#register',
  3,
  1
);

INSERT INTO `corporate_reports` (
  `id`, `title`, `title_en`, `category`, `year`,
  `description`, `description_en`, `file_url`, `file_size`, `published_date`, `is_active`
) VALUES
(
  1,
  'Laporan Tahunan 2025: Mengakselerasi Ketahanan Infrastruktur Digital',
  'Annual Report 2025: Accelerating Digital Infrastructure Resilience',
  'Annual Report',
  '2025',
  'Laporan tahunan komprehensif mencakup kinerja operasional jaringan 5 juta homepass, tata kelola perusahaan (GCG), dan strategi ekspansi infrastruktur 2026.',
  'Comprehensive annual report covering 5 million homepass operational performance, Good Corporate Governance (GCG), and 2026 infrastructure expansion strategy.',
  '/uploads/reports/sample-annual-report-2025.pdf',
  '4.82 MB',
  '2026-04-15',
  1
),
(
  2,
  'Laporan Keuangan Konsolidasian Kuartal III 2026 (Ditelaah)',
  'Consolidated Financial Statements Q3 2026 (Reviewed)',
  'Financial Statement',
  '2026',
  'Laporan keuangan konsolidasian kuartal ketiga tahun buku 2026 beserta catatan atas laporan keuangan sesuai standar akuntansi keuangan Indonesia.',
  'Third-quarter 2026 consolidated financial statements and accompanying notes prepared in accordance with Indonesian Financial Accounting Standards.',
  '/uploads/reports/sample-financial-statement-2026.pdf',
  '2.35 MB',
  '2026-10-28',
  1
),
(
  3,
  'Laporan Keberlanjutan & ESG 2025: Inisiatif Fiber Hijau & Inklusi Digital',
  'Sustainability & ESG Report 2025: Green Fiber & Digital Inclusion',
  'Sustainability Report',
  '2025',
  'Laporan keberlanjutan mengenai efisiensi energi pusat jaringan, pengurangan jejak karbon operasional, serta program inklusi literasi digital nasional.',
  'Sustainability disclosure highlighting network center energy efficiency, operational carbon footprint reduction, and nationwide digital literacy programs.',
  '/uploads/reports/sample-sustainability-report-2025.pdf',
  '3.60 MB',
  '2026-04-20',
  1
);

INSERT INTO `articles` (
  `id`, `title`, `title_en`, `slug`, `category`,
  `excerpt`, `excerpt_en`, `content`, `content_en`,
  `thumbnail_url`, `author`, `published_at`, `is_published`
) VALUES
(
  1,
  'Capai Tonggak 5 Juta Homepass, JSN Perluas Jaringan Fiber Optik Generasi Baru di 48 Kota',
  'Reaching 5 Million Homepasses Milestone, JSN Expands Next-Gen Fiber Network Across 48 Cities',
  'capai-tonggak-5-juta-homepass-ekspansi-fiber-optik',
  'Network Expansion',
  'Perluasan infrastruktur backbone DWDM berkapasitas multi-terabit memperkuat keandalan konektivitas rumah tangga dan kawasan industri di Jawa, Sumatera, dan Bali.',
  'Multi-terabit DWDM backbone expansion strengthens broadband reliability for residential households and industrial corridors across Java, Sumatra, and Bali.',
  'JAKARTA — PT JSN Telekomunikasi Tbk secara resmi mengumumkan pencapaian tonggak strategis 5 juta homepass jaringan fiber-to-the-home (FTTH) yang tersebar di 48 kota dan kabupaten utama di Indonesia.\n\nPencapaian ini didukung oleh modernisasi jaringan tulang punggung (backbone) berbasis teknologi Dense Wavelength Division Multiplexing (DWDM) yang mampu menghantarkan kapasitas multi-terabit dengan latensi sangat rendah.\n\n"Investasi berkelanjutan pada infrastruktur terbuka (open-access fiber infrastructure) merupakan wujud komitmen kami dalam mempercepat pemerataan akses pita lebar berkualitas tinggi bagi masyarakat dan pelaku industri nasional," ujar Direktur Teknologi & Jaringan dalam keterangan resminya di Jakarta.\n\nKe depan, perseroan menargetkan integrasi kecerdasan buatan pada sistem pemantauan jaringan (AI-Driven Network Operations Center) guna menjaga tingkat ketersediaan layanan di atas 99,95%.',
  'JAKARTA — PT JSN Telekomunikasi Tbk officially announced a major strategic milestone of 5 million fiber-to-the-home (FTTH) homepasses spanning 48 major cities and regencies across Indonesia.\n\nThis achievement is powered by the modernization of its Dense Wavelength Division Multiplexing (DWDM) core backbone capable of delivering multi-terabit capacity with ultra-low latency.\n\n"Sustained investment in open-access fiber infrastructure reflects our long-term commitment to accelerating equitable high-speed broadband access for communities and national industries," stated the Chief Technology & Network Officer in Jakarta.\n\nLooking ahead, the company is deploying AI-Driven Network Operations Center automation to maintain core network availability above 99.95%.',
  'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80',
  'Corporate Communications',
  '2026-11-24',
  1
),
(
  2,
  'Hadirkan Solusi Managed SD-WAN & Multi-Cloud Connect bagi Industri Perbankan dan Finansial',
  'Launching Managed SD-WAN & Multi-Cloud Connect Solutions for Banking and Financial Institutions',
  'solusi-managed-sd-wan-multi-cloud-industri-finansial',
  'Press Release',
  'Layanan jaringan cerdas terenkripsi penuh ini memungkinkan korporasi menghubungkan ratusan kantor cabang ke pusat data dan cloud publik secara instan.',
  'Fully encrypted intelligent network orchestration enables enterprises to seamlessly interconnect hundreds of branch offices with data centers and public clouds.',
  'JAKARTA — Menjawab kebutuhan transformasi digital sektor jasa keuangan yang menuntut keamanan tinggi serta kelincahan operasional, divisi Enterprise PT JSN Telekomunikasi Tbk meluncurkan platform Managed SD-WAN 2.0 dan Multi-Cloud Direct Connect.\n\nSolusi ini memadukan jalur dedicated fiber optik dengan orkestrasi trafik berbasis aplikasi secara real-time, dilengkapi fitur Zero-Trust Network Access (ZTNA) serta proteksi DDoS terintegrasi.\n\nMelalui satu portal manajemen terpusat, tim TI perusahaan dapat memantau performa jaringan ratusan kantor cabang di seluruh Indonesia sekaligus mengatur prioritas bandwidth untuk aplikasi kritikal perbankan.',
  'JAKARTA — Addressing the digital transformation demands of financial institutions requiring uncompromising security and operational agility, PT JSN Telekomunikasi Tbk Enterprise Division has unveiled Managed SD-WAN 2.0 and Multi-Cloud Direct Connect.\n\nThe solution combines dedicated fiber optic circuits with real-time application-aware traffic steering, Zero-Trust Network Access (ZTNA), and integrated DDoS mitigation.\n\nThrough a single centralized orchestration portal, enterprise IT teams gain full visibility across hundreds of nationwide branches while prioritizing mission-critical banking workloads.',
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
  'Enterprise Solutions Team',
  '2026-11-10',
  1
),
(
  3,
  'Fokus Belanja Modal 2026 Difokuskan pada Infrastruktur Hijau dan Edge Data Center',
  '2026 Capital Expenditure Focused on Green Fiber Infrastructure and Regional Edge Data Centers',
  'rupst-fokus-belanja-modal-2026-infrastruktur-hijau',
  'Corporate Action',
  'Perseroan memperkuat struktur permodalan untuk mendukung ekspansi jaringan hemat energi dan pusat data tepi (edge) di kota tier-2.',
  'Strengthened capital allocation accelerates energy-efficient optical network densification and low-latency edge facilities across high-growth cities.',
  'JAKARTA — PT JSN Telekomunikasi Tbk menyetujui penguatan alokasi belanja modal strategis tahun buku berjalan untuk mempercepat ekspansi jaringan fiber ramah lingkungan.\n\nSepanjang tahun berjalan, perseroan mencatatkan pertumbuhan pendapatan segmen Enterprise sebesar 18,4% secara tahunan (YoY), ditopang oleh meningkatnya adopsi layanan konektivitas korporasi dan interkoneksi pusat data.\n\nManajemen menegaskan bahwa alokasi belanja modal difokuskan pada densifikasi jaringan fiber optik bernilai ekonomi tinggi serta penerapan perangkat jaringan hemat energi sesuai peta jalan ESG perusahaan.',
  'JAKARTA — PT JSN Telekomunikasi Tbk has approved strategic capital expenditure allocation aimed at accelerating green optical network expansion and regional edge interconnectivity.\n\nDuring the current fiscal period, the Enterprise segment recorded 18.4% year-on-year revenue growth driven by strong corporate connectivity and data center interconnection demand.\n\nManagement emphasized that capital deployment prioritizes high-yield optical densification alongside energy-efficient optical transmission hardware aligned with the corporate ESG roadmap.',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
  'Corporate Secretary',
  '2026-10-29',
  1
),
(
  4,
  'Program Konektivitas Sekolah Digital Jangkau 250 Institusi Pendidikan dan Komunitas UMKM',
  'Digital School Connectivity Initiative Reaches 250 Educational Institutions and SME Communities',
  'program-konektivitas-sekolah-digital-dan-umkm',
  'CSR & Sustainability',
  'Inisiatif keberlanjutan tahunan perseroan menghadirkan akses internet berkecepatan tinggi gratis serta pelatihan keamanan siber bagi generasi muda.',
  'Annual sustainability program delivers complimentary high-speed fiber broadband and cybersecurity workshops for vocational students and local entrepreneurs.',
  'BANDUNG — Sebagai bagian dari pilar tanggung jawab sosial dan keberlanjutan (ESG), PT JSN Telekomunikasi Tbk memperluas cakupan program "Nusantara Terkoneksi" ke lebih dari 250 sekolah kejuruan dan sentra komunitas UMKM.\n\nSelain menyediakan akses internet fiber berkecepatan tinggi, para relawan insinyur jaringan perusahaan turut memberikan lokakarya literasi digital, komputasi awan dasar, serta kesadaran keamanan siber.\n\nProgram ini diharapkan dapat mencetak talenta digital baru yang siap bersaing di ekosistem industri teknologi nasional.',
  'BANDUNG — As part of its social responsibility and ESG pillar, PT JSN Telekomunikasi Tbk has expanded its "Connected Nusantara" initiative to more than 250 vocational schools and SME community hubs.\n\nBeyond providing complimentary high-speed fiber internet, volunteer network engineers conduct hands-on workshops covering digital literacy, cloud fundamentals, and cybersecurity awareness.\n\nThe initiative aims to nurture future-ready digital talent across Indonesia.',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80',
  'Sustainability & CSR Desk',
  '2026-10-12',
  1
);

INSERT INTO `leads` (
  `id`, `submission_type`, `company_name`, `industry`, `company_size`, `company_address`,
  `pic_name`, `pic_role`, `pic_email`, `pic_phone`, `interested_pillar`, `estimated_bandwidth`, `notes`, `status`
) VALUES
(
  1,
  'Service Registration',
  'PT Bank Nusantara Digital Tbk',
  'Banking & Financial Services',
  '500+ Employees',
  'Jl. MH Thamrin No. 18, Jakarta Pusat',
  'Hendri Wijaya',
  'VP IT Infrastructure',
  'hendri.wijaya@banknusantara.co.id',
  '08119203456',
  'Enterprise',
  '1 Gbps - 10 Gbps Dedicated',
  'Membutuhkan interkoneksi Metro-E antar 24 cabang Jabodetabek dan DRC Cikarang.',
  'Qualified'
),
(
  2,
  'Partnership',
  'Grand Horizon Hospitality Group',
  'Hospitality & Commercial Real Estate',
  '200-500 Employees',
  'Jl. Sunset Road No. 88, Badung, Bali',
  'Nadya Kusuma',
  'Director of Operations',
  'nadya@grandhorizon.id',
  '081234567890',
  'Commercial',
  '500 Mbps - 1 Gbps',
  'Penjajakan kerjasama Managed Wi-Fi & 4K Hospitality IPTV untuk 3 properti hotel baru.',
  'New'
)
ON DUPLICATE KEY UPDATE `company_name` = VALUES(`company_name`);

INSERT INTO `hero_slides` (
  `id`, `badge`, `badge_en`, `title`, `title_en`,
  `subtitle`, `subtitle_en`,
  `cta_primary_text`, `cta_primary_text_en`, `cta_primary_link`,
  `image_url`, `sort_order`, `is_active`
) VALUES
(
  1,
  'INFRASTRUKTUR FIBER OPTIK & ICT GENERASI BARU',
  'NEXT-GEN FIBER OPTIC & ICT INFRASTRUCTURE',
  'Mentransformasi Indonesia Melalui Konektivitas Digital Andal',
  'Transforming Indonesia Through Reliable Digital Connectivity',
  'Mengoperasikan jaringan tulang punggung fiber optik multi-terabit dengan lebih dari 5 juta homepass di 48+ kota untuk mengakselerasi pertumbuhan ekonomi digital Nusantara.',
  'Operating a multi-terabit fiber optic backbone reaching over 5 million homepasses across 48+ cities to accelerate Indonesia''s digital economy.',
  'Jelajahi Layanan Kami',
  'Explore Our Business',
  '/#business',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=85',
  1,
  1
),
(
  2,
  'SOLUSI ENTERPRISE SD-WAN & MULTI-CLOUD CONNECT',
  'ENTERPRISE SD-WAN & MULTI-CLOUD CONNECT',
  'Arsitektur Jaringan Kritikal untuk Korporasi Modern',
  'Mission-Critical Network Architecture for Modern Enterprises',
  'Interkoneksi pusat data Tier-IV, Managed SD-WAN terenkripsi penuh, dan jaminan SLA 99,95% yang dipantau secara proaktif 24/7 oleh AI-Driven Network Operations Center.',
  'Tier-IV data center interconnection, fully encrypted Managed SD-WAN, and 99.95% SLA uptime proactively monitored 24/7 by our AI-Driven NOC.',
  'Ajukan Konsultasi SLA',
  'Request Enterprise SLA',
  '/#register',
  'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1920&q=85',
  2,
  1
),
(
  3,
  'EKOSISTEM DIGITAL BERKELANJUTAN & JANGKAUAN NASIONAL',
  'SUSTAINABLE DIGITAL ECOSYSTEM & NATIONWIDE REACH',
  'Menghubungkan Jutaan Rumah Tangga dengan Teknologi Fiber Hijau',
  'Connecting Millions of Homes with Green Fiber Technology',
  'Menghadirkan layanan broadband simetris berkecepatan tinggi dan hiburan 4K IPTV ramah lingkungan guna mewujudkan inklusi digital berkelanjutan di seluruh Indonesia.',
  'Delivering ultra-fast symmetrical broadband and eco-efficient 4K IPTV entertainment to foster sustainable digital inclusion across the archipelago.',
  'Lihat Peta Jangkauan',
  'Explore Coverage Area',
  '/#coverage',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=85',
  3,
  1
);

INSERT INTO `coverage_points` (
  `id`, `city_name`, `province`, `latitude`, `longitude`, `homepasses`, `backbone_capacity`, `status`,
  `description`, `description_en`
) VALUES
(
  1,
  'Jakarta',
  'Jakarta Raya',
  -6.208800,
  106.845600,
  '1,850,000+',
  '1.6 Tbps Core DWDM Ring',
  'Active',
  'Pusat interkoneksi nasional (Core NOC & Tier-IV Data Center Interconnect) yang melayani koridor bisnis Jabodetabek dan kawasan industri sekitarnya.',
  'National interconnection core hub (Core NOC & Tier-IV Data Center Interconnect) serving Greater Jakarta business districts and surrounding industrial estates.'
),
(
  2,
  'Surabaya',
  'Jawa Timur',
  -7.257500,
  112.752100,
  '820,000+',
  '800 Gbps East Java Hub',
  'Active',
  'Gerbang utama backbone Indonesia Timur dengan redundansi kabel laut dan jaringan FTTH padat di kawasan metropolitan Gerbangkertosusila.',
  'Primary Eastern Java backbone gateway featuring submarine cable redundancy and high-density FTTH coverage across Greater Surabaya.'
),
(
  3,
  'Bandung',
  'Jawa Barat',
  -6.917500,
  107.619100,
  '640,000+',
  '800 Gbps Metro Ethernet',
  'Active',
  'Infrastruktur Metro-E berlatensi ultra-rendah untuk ekosistem pendidikan tinggi, kreatif digital, perhotelan, dan residensial Bandung Raya.',
  'Ultra-low-latency Metro-Ethernet infrastructure powering higher education, digital creative hubs, hospitality, and residential estates across Greater Bandung.'
),
(
  4,
  'Medan',
  'Sumatera Utara',
  3.595200,
  98.672200,
  '480,000+',
  '400 Gbps Sumatra Gateway',
  'Active',
  'POP regional Sumatera bagian utara dengan konektivitas langsung ke jaringan bawah laut internasional Selat Malaka.',
  'Northern Sumatra regional POP featuring direct low-latency routing to international Malacca Strait subsea cable systems.'
),
(
  5,
  'Semarang',
  'Jawa Tengah',
  -6.966700,
  110.416700,
  '390,000+',
  '400 Gbps North Coast Ring',
  'Active',
  'Simpul distribusi utama jalur Pantura dan Selatan Jawa Tengah yang menghubungkan kawasan industri terpadu Kendal & Batang.',
  'Central Java distribution hub bridging northern and southern optical rings and integrated industrial zones in Kendal and Batang.'
),
(
  6,
  'Denpasar',
  'Bali',
  -8.670500,
  115.212600,
  '310,000+',
  '400 Gbps Hospitality & Subsea Ring',
  'Active',
  'Jaringan khusus perhotelan bintang lima, kawasan MICE internasional, serta konektivitas residensial premium di Denpasar, Badung, dan Gianyar.',
  'Dedicated hospitality fiber network serving five-star resorts, international MICE venues, and premium residences across Denpasar, Badung, and Gianyar.'
),
(
  7,
  'Makassar',
  'Sulawesi Selatan',
  -5.147700,
  119.432700,
  '265,000+',
  '400 Gbps Eastern Gateway',
  'Active',
  'Hub tulang punggung regional Sulawesi dan Indonesia Timur yang melayani sektor pelabuhan, logistik nasional, dan perbankan.',
  'Sulawesi and Eastern Indonesia regional backbone hub supporting maritime ports, national logistics, and financial services.'
),
(
  8,
  'Balikpapan',
  'Kalimantan Timur',
  -1.237900,
  116.852900,
  '195,000+',
  '400 Gbps IKN & Energy Corridor',
  'Expanding',
  'Ekspansi agresif jaringan fiber korporasi untuk koridor energi Kalimantan Timur serta dukungan konektivitas Ibu Kota Nusantara (IKN).',
  'Rapid enterprise fiber expansion supporting East Kalimantan''s energy corridor and Nusantara Capital City (IKN) digital connectivity.'
),
(
  9,
  'Palembang',
  'Sumatera Selatan',
  -2.976100,
  104.775400,
  '175,000+',
  '200 Gbps South Sumatra Ring',
  'Active',
  'Layanan broadband komersial dan dedicated enterprise bagi sektor agribisnis, energi, serta pusat perdagangan Sumatera Selatan.',
  'Commercial broadband and dedicated enterprise fiber serving agribusiness, energy corporations, and trade centers across South Sumatra.'
),
(
  10,
  'Yogyakarta',
  'Yogyakarta',
  -7.795600,
  110.369500,
  '160,000+',
  '200 Gbps Digital & Academic Hub',
  'Active',
  'Konektivitas berkecepatan tinggi untuk klaster universitas, pusat riset teknologi, startup digital, dan industri pariwisata.',
  'High-speed optical connectivity empowering university clusters, R&D centers, technology startups, and cultural tourism.'
);

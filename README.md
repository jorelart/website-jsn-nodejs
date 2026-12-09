# JSN Corporate Telecom & ISP Web CMS

Full-Stack Corporate Web & Content Management System (CMS) untuk perusahaan Telekomunikasi / Internet Service Provider (ISP) bergaya korporat modern terinspirasi dari portal emiten telekomunikasi (**PT Link Net Tbk**).

---

## 1. Tech Stack & Arsitektur Monorepo

- **`/backend` (REST API & Static File Server)**
  - Node.js & Express.js
  - MySQL2 (`mysql2/promise` Connection Pool)
  - Autentikasi Admin berbasis **JWT (`jsonwebtoken`)** & **`bcryptjs`**
  - Upload gambar thumbnail & dokumen PDF menggunakan **Multer**
  - CORS & `dotenv`
- **`/frontend` (Public Corporate Portal & Admin CMS Panel)**
  - React 18 (Vite)
  - Tailwind CSS (`Plus Jakarta Sans`, palet putih-abu bersih & tema gradasi biru korporat `linear-gradient(60deg, #1b5ca2, #227fc0, #227fc0)`)
  - React Router DOM v6
  - Axios (dengan JWT Request/Response Interceptor)
  - Lucide React Icons
  - **amCharts 5** (`@amcharts/amcharts5` & `@amcharts/amcharts5-geodata/indonesiaLow`) untuk Peta Cakupan Jaringan & POP Indonesia interaktif

---

## 2. Struktur Direktori

```text
website-jsn-nodejs/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── settingsController.js
│   │   ├── serviceController.js
│   │   ├── articleController.js
│   │   ├── reportController.js
│   │   ├── heroSlideController.js
│   │   ├── coverageController.js
│   │   └── leadController.js
│   ├── database/
│   │   ├── schema.sql          # DDL MySQL + Seeder Awal Lengkap
│   │   └── initDb.js           # Otomasi migrasi SQL & generator PDF sampel
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── settingsRoutes.js
│   │   ├── serviceRoutes.js
│   │   ├── articleRoutes.js
│   │   ├── reportRoutes.js
│   │   ├── heroSlideRoutes.js
│   │   ├── coverageRoutes.js
│   │   └── leadRoutes.js
│   ├── uploads/
│   │   ├── images/
│   │   └── reports/
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── admin/          # AdminLayout, ProtectedRoute
    │   │   └── public/         # PublicLayout, Navbar (Hover Mega Menu), HeroSection (Full-Bleed Slider), CoverageAreaSection (amCharts 5), Pillars, Reports, Media, MultiStepForm, Footer, CookieBanner
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── NewsListPage.jsx
    │   │   ├── ArticleDetailPage.jsx
    │   │   └── admin/          # Login, Dashboard, Settings, HeroSlides, Services, Coverage, Articles, Reports, Leads
    │   ├── services/
    │   │   └── api.js
    │   └── utils/
    │       └── iconMap.jsx
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 3. Cara Menjalankan Proyek

### A. Persiapan Database MySQL
Pastikan layanan **MySQL** (misal melalui Laragon) sudah aktif, sesuaikan kredensial di `backend/.env`, lalu jalankan migrasi otomatis beserta seeder:

```bash
cd backend
npm install
npm run db:init
```
*(Atau Anda juga dapat mengimpor file `backend/database/schema.sql` secara manual melalui phpMyAdmin / HeidiSQL).*

### B. Menjalankan Server Backend (`http://localhost:5000`)
```bash
cd backend
npm run dev
```

### C. Menjalankan Server Frontend (`http://localhost:5173`)
Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```

---

## 4. Akses Portal & Akun Default Admin CMS

- **Landing Page Publik:** `http://localhost:5173/`
- **Admin CMS Login:** `http://localhost:5173/admin/login`
  - **Email:** `admin@jsn.co.id`
  - **Password:** `admin123`

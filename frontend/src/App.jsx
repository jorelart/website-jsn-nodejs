import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import PublicLayout from './components/public/PublicLayout';
import LandingPage from './pages/LandingPage';
import NewsListPage from './pages/NewsListPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import SpeedtestPage from './pages/SpeedtestPage';

import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminHeroSlidesPage from './pages/admin/AdminHeroSlidesPage';
import AdminServicesPage from './pages/admin/AdminServicesPage';
import AdminCoveragePage from './pages/admin/AdminCoveragePage';
import AdminArticlesPage from './pages/admin/AdminArticlesPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminLeadsPage from './pages/admin/AdminLeadsPage';
import AdminPartnersPage from './pages/admin/AdminPartnersPage';
import AdminGalleryPage from './pages/admin/AdminGalleryPage';

const App = () => {
  return (
    <AuthProvider>
      <Routes>
          {/* Global Public Layout Wrapper (Sticky Navbar + Stock Ticker + Hover Mega Menus + Footer) */}
        <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about-us" element={<Navigate to="/#about" replace />} />
            <Route path="/media" element={<Navigate to="/#media" replace />} />
            <Route path="/news" element={<NewsListPage />} />
            <Route path="/speedtest" element={<SpeedtestPage />} />
            <Route path="/news/:slug" element={<ArticleDetailPage />} />
            <Route path="/articles/:slug" element={<ArticleDetailPage />} />
            <Route path="/en" element={<LandingPage />} />
            <Route path="/en/about-us" element={<Navigate to="/en/#about" replace />} />
            <Route path="/en/media" element={<Navigate to="/en/#media" replace />} />
            <Route path="/en/news" element={<NewsListPage />} />
            <Route path="/en/speedtest" element={<SpeedtestPage />} />
            <Route path="/en/news/:slug" element={<ArticleDetailPage />} />
            <Route path="/en/articles/:slug" element={<ArticleDetailPage />} />
            <Route path="/en/*" element={<Navigate to="/en" replace />} />
          </Route>

          {/* Admin CMS Authentication */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Admin CMS Panel */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="hero-slides" element={<AdminHeroSlidesPage />} />
            <Route path="services" element={<AdminServicesPage />} />
            <Route path="coverage" element={<AdminCoveragePage />} />
            <Route path="articles" element={<AdminArticlesPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="leads" element={<AdminLeadsPage />} />
            <Route path="partners" element={<AdminPartnersPage />} />
            <Route path="gallery" element={<AdminGalleryPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;

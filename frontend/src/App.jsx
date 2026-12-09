import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import PublicLayout from './components/public/PublicLayout';
import LandingPage from './pages/LandingPage';
import NewsListPage from './pages/NewsListPage';
import ArticleDetailPage from './pages/ArticleDetailPage';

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

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Global Public Layout Wrapper (Sticky Navbar + Stock Ticker + Hover Mega Menus + Footer) */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/news" element={<NewsListPage />} />
            <Route path="/news/:slug" element={<ArticleDetailPage />} />
            <Route path="/articles/:slug" element={<ArticleDetailPage />} />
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
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;

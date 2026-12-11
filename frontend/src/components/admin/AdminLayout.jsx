import React, { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Sliders,
  GalleryHorizontalEnd,
  Layers,
  MapPin,
  Newspaper,
  FileText,
  Inbox,
  Handshake,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const MENU_ITEMS = [
  { label: "Dashboard", to: "/admin", end: true, icon: LayoutDashboard },
  { label: "Site Settings & Stats", to: "/admin/settings", icon: Sliders },
  {
    label: "Hero Slider",
    to: "/admin/hero-slides",
    icon: GalleryHorizontalEnd,
  },
  { label: "Gallery", to: "/admin/gallery", icon: GalleryHorizontalEnd },
  { label: "Business Pillars", to: "/admin/services", icon: Layers },
  { label: "Coverage Map (POP)", to: "/admin/coverage", icon: MapPin },
  { label: "Media & Press Release", to: "/admin/articles", icon: Newspaper },
  { label: "Corporate Reports", to: "/admin/reports", icon: FileText },
  { label: "Leads & Submissions", to: "/admin/leads", icon: Inbox },
  { label: "Partners & Logos", to: "/admin/partners", icon: Handshake },
];

const AdminLayout = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-gray-950 text-gray-300">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-gray-800 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white font-extrabold shadow-brand">
              JSN
            </div>
            <div>
              <span className="block text-sm font-extrabold text-white">
                Corporate CMS
              </span>
              <span className="block text-[11px] text-gray-400">
                Telecom Admin Panel
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-800 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-6 space-y-1.5 px-3">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-brand-gradient text-white font-bold shadow-brand"
                      : "text-gray-400 hover:bg-gray-900 hover:text-white"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom User & Logout */}
      <div className="border-t border-gray-800 p-4 space-y-3">
        <div className="rounded-xl bg-gray-900 px-3.5 py-2.5">
          <p className="text-xs font-bold text-white truncate">
            {admin?.name || "Administrator"}
          </p>
          <p className="text-[11px] text-gray-400 truncate">{admin?.email}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-800 bg-gray-900 px-4 py-2.5 text-xs font-bold text-rose-400 transition hover:bg-rose-500/10 hover:border-rose-500/30"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative flex w-64 max-w-xs flex-1 flex-col z-50">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm sm:text-base font-extrabold text-gray-900">
              Content Management System
            </h1>
          </div>

          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-4 py-1.5 text-xs font-bold text-gray-700 hover:border-[#227fc0] hover:bg-brand-50 hover:text-[#1b5ca2] transition"
          >
            <span>View Live Website</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#227fc0]" />
          </Link>
        </header>

        {/* Page Outlet */}
        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { getAuth, clearAuth, getUserAvatar } from '../utils/auth';

/**
 * AdminLayout
 * -----------
 * Shared responsive shell for all /admin/* pages:
 * - /admin          (Overview)
 * - /admin/users    (Users)
 * - /admin/matches  (Matches)
 * - /admin/reports  (Reports)
 * - /admin/settings (Settings)
 */
export default function AdminLayout({ title, subtitle, onRefresh, children }) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const auth = getAuth();
  const adminName = auth?.admin?.name || 'MazeQuest Admin';

  const handleAdminLogout = () => {
    clearAuth();
    navigate('/admin/login', { replace: true });
  };

  const navItems = [
    { label: 'Overview', to: '/admin', icon: 'dashboard', end: true },
    { label: 'Users', to: '/admin/users', icon: 'group' },
    { label: 'Matches', to: '/admin/matches', icon: 'sports_esports' },
    { label: 'Reports', to: '/admin/reports', icon: 'flag' },
    { label: 'Settings', to: '/admin/settings', icon: 'settings' },
  ];

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] font-body-md text-body-md antialiased min-h-screen flex sci-fi-grid">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 shadow-sm z-30 flex-col justify-between px-4 py-6">
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-3 px-2">
            <img
              alt="Admin avatar"
              className="w-10 h-10 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
              src={getUserAvatar(adminName)}
            />
            <div className="min-w-0">
              <div className="font-headline-sm text-headline-sm text-[#0F172A] tracking-tight truncate">
                {adminName}
              </div>
              <div className="font-label-sm text-label-sm text-[#475569]">System Control</div>
            </div>
          </div>

          <nav aria-label="Admin Navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 py-2.5 pl-3 rounded-r-lg font-label-lg text-label-lg transition-all duration-200 ${
                    isActive
                      ? 'border-l-2 border-primary text-primary bg-primary/5'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-1.5 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={handleAdminLogout}
            className="flex items-center gap-3 py-2 text-[#475569] pl-3 font-label-lg text-label-lg transition-all duration-200 hover:text-error text-left"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-white h-full border-r border-slate-200 p-5 flex flex-col justify-between z-50">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <span className="font-headline-sm text-headline-sm text-[#0F172A] truncate">
                  {adminName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 py-2.5 px-3 rounded-lg font-label-lg text-label-lg ${
                        isActive ? 'bg-primary/10 text-primary' : 'text-[#475569]'
                      }`
                    }
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="font-label-lg text-label-lg text-error px-3 py-2 text-left flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#475569] hover:text-[#0F172A] shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline-md text-headline-md text-[#0F172A] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="font-body-sm text-body-sm text-[#475569] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="px-3 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-label-md text-label-md shadow-sm flex items-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">refresh</span>
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleAdminLogout}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-[#475569] hover:text-error hover:border-error/40 font-label-md text-label-md shadow-sm transition-all duration-200 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 max-w-[1600px] w-full mx-auto flex flex-col gap-6">
          {children}
        </main>
      </div>
    </div>
  );
}

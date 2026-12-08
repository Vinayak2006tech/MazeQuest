import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getAuth, clearAuth, getUserAvatar } from '../utils/auth';

/**
 * Top Navigation Bar
 * - variant="landing": Sticky public navbar with Login & Play Now CTAs
 * - variant="app": Role-aware authenticated navbar:
 *   - role === "user":  shows Dashboard, Play, Leaderboard, Profile
 *   - role === "admin": shows Admin Panel only
 *   - Logout clears auth storage and redirects user -> /login, admin -> /admin/login
 */
export default function Navbar({ variant = 'app' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const auth = getAuth();
  const role = auth?.role;

  const handleLogout = () => {
    const currentRole = role;
    clearAuth();
    setMobileOpen(false);
    // Redirect based on role
    navigate(currentRole === 'admin' ? '/admin/login' : '/login', { replace: true });
  };

  if (variant === 'landing') {
    return (
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="flex justify-between items-center w-full px-margin py-space-md max-w-7xl mx-auto">
          <Link to="/" className="flex items-center gap-space-sm group">
            <span className="material-symbols-outlined text-primary text-2xl transition-transform duration-200 group-hover:scale-110">
              grid_view
            </span>
            <span className="font-headline-md text-headline-md text-[#0F172A] font-bold tracking-tight">
              MazeQuest
            </span>
          </Link>

          <div className="flex items-center gap-space-sm md:gap-space-md">
            <Link
              to="/login"
              className="px-space-md py-space-sm rounded-xl border border-slate-300 bg-white text-[#0F172A] font-label-lg text-label-lg hover:border-primary hover:text-primary transition-all duration-200"
            >
              Login
            </Link>
            <Link
              to={role === 'admin' ? '/admin' : role === 'user' ? '/dashboard' : '/login'}
              className="px-space-lg py-space-sm rounded-xl bg-primary hover:bg-primary-hover text-white font-label-lg text-label-lg font-bold neon-glow-green transition-all duration-200"
            >
              Play Now
            </Link>
          </div>
        </div>
      </header>
    );
  }

  // Role-based navigation links: never show Admin Panel to normal users
  const navItems =
    role === 'admin'
      ? [{ label: 'Admin Panel', to: '/admin' }]
      : role === 'user'
      ? [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Play', to: '/lobby' },
          { label: 'Leaderboard', to: '/leaderboard' },
          { label: 'Profile', to: '/profile' },
        ]
      : [];

  const displayName =
    role === 'admin'
      ? auth?.admin?.name || 'Admin'
      : auth?.user?.username || 'Player';
  const userCoins = auth?.user?.coins ?? 0;
  const avatarUrl = getUserAvatar(displayName);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-sm">
      <div className="flex justify-between items-center w-full px-4 sm:px-6 py-3 max-w-7xl mx-auto">
        {/* Brand Logo + Desktop Role-Based Nav */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">grid_4x4</span>
            </div>
            <span className="font-headline-md text-headline-md text-[#0F172A] font-bold tracking-tight">
              MazeQuest
            </span>
          </Link>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? 'font-label-lg text-label-lg border-b-2 border-primary text-primary pb-1 transition-all duration-200'
                    : 'font-label-lg text-label-lg text-[#475569] hover:text-[#0F172A] pb-1 transition-all duration-200'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right Telemetry: Coins (for users), Avatar, Logout, Mobile Menu Button */}
        <div className="flex items-center gap-3 sm:gap-4">
          {role === 'user' && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-600">
              <span
                className="material-symbols-outlined text-[18px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                monetization_on
              </span>
              <span className="font-label-lg text-label-lg text-[#0F172A]">
                {userCoins.toLocaleString()}
              </span>
            </div>
          )}

          <Link
            to={role === 'admin' ? '/admin' : '/profile'}
            className="relative block shrink-0"
            title={displayName}
          >
            <img
              alt={displayName}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border-2 border-primary-container bg-slate-100"
              src={avatarUrl}
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-primary-container ring-2 ring-white" />
          </Link>

          {role && (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-[#475569] hover:text-error hover:border-error/40 font-label-md text-label-md transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Logout</span>
            </button>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-slate-200 text-[#475569] hover:text-[#0F172A] hover:bg-slate-50"
          >
            <span className="material-symbols-outlined text-[20px]">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                isActive
                  ? 'px-3 py-2.5 rounded-xl bg-emerald-50 text-primary font-label-lg text-label-lg'
                  : 'px-3 py-2.5 rounded-xl text-[#475569] hover:bg-slate-50 hover:text-[#0F172A] font-label-lg text-label-lg'
              }
            >
              {item.label}
            </NavLink>
          ))}
          {role && (
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2.5 rounded-xl text-left text-error hover:bg-red-50 font-label-lg text-label-lg flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Logout</span>
            </button>
          )}
        </nav>
      )}
    </header>
  );
}

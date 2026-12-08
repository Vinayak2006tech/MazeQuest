import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../components/StatCard';
import { clearAuth } from '../utils/auth';
import {
  ADMIN_STATS,
  ADMIN_WEEKLY_WINS,
  ADMIN_USERS,
  ADMIN_TOP_PLAYERS,
  CURRENT_PLAYER,
} from '../assets/mockData';

/**
 * AdminPage (Route: "/admin")
 * System Control dashboard with fixed left sidebar (collapsible on mobile),
 * 4 KPI StatCards, 30-day SVG area chart, 7-day Players vs AI Bot bar chart,
 * searchable Users moderation table, and Top Players panel.
 */
export default function AdminPage() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('Overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState(ADMIN_USERS);

  const handleAdminLogout = () => {
    clearAuth();
    navigate('/admin/login', { replace: true });
  };

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Toggle Active / Banned state in mock UI
  const toggleBanUser = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Banned' : 'Active' } : u
      )
    );
  };

  const navItems = [
    { label: 'Overview', icon: 'dashboard' },
    { label: 'Users', icon: 'group' },
    { label: 'Matches', icon: 'sports_esports' },
    { label: 'Reports', icon: 'flag' },
    { label: 'Settings', icon: 'settings' },
  ];

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] font-body-md text-body-md antialiased min-h-screen flex sci-fi-grid">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 shadow-sm z-30 flex-col justify-between px-4 py-6">
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-3 px-2">
            <img
              alt="Admin avatar"
              className="w-10 h-10 rounded-lg object-cover border border-slate-200 bg-slate-100"
              src={CURRENT_PLAYER.avatar}
            />
            <div>
              <div className="font-headline-sm text-headline-sm text-[#0F172A] tracking-tight">
                MazeQuest Admin
              </div>
              <div className="font-label-sm text-label-sm text-[#475569]">System Control</div>
            </div>
          </div>

          <nav aria-label="Admin Navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setActiveNav(item.label)}
                className={`flex items-center gap-3 py-2.5 pl-3 rounded-r-lg font-label-lg text-label-lg transition-all duration-200 text-left ${
                  activeNav === item.label
                    ? 'border-l-2 border-primary text-primary bg-primary/5'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span>{item.label}</span>
              </button>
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
                <span className="font-headline-sm text-headline-sm text-[#0F172A]">
                  MazeQuest Admin
                </span>
                <button type="button" onClick={() => setMobileMenuOpen(false)}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.label);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 py-2.5 px-3 rounded-lg font-label-lg text-label-lg ${
                      activeNav === item.label
                        ? 'bg-primary/10 text-primary'
                        : 'text-[#475569]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="font-label-lg text-label-lg text-error px-3 text-left flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#475569] hover:text-[#0F172A]"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <div>
              <h1 className="font-headline-md text-headline-md text-[#0F172A]">{activeNav}</h1>
              <p className="font-body-sm text-body-sm text-[#475569]">
                Real-time telemetry, player activity, and match analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F1F5F9] border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-primary-container" />
              <span className="font-label-md text-label-md text-[#0F172A]">All Shards Online</span>
            </div>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-[#475569] hover:text-error hover:border-error/40 font-label-lg text-label-lg shadow-sm transition-all duration-200 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="p-6 max-w-[1600px] w-full mx-auto flex flex-col gap-6">
          {/* 4 KPI Stat Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {ADMIN_STATS.map((stat) => (
              <StatCard
                key={stat.id}
                label={stat.label}
                value={stat.value}
                icon={stat.icon}
                tone={stat.badgeTone}
                badge={stat.badge}
                layout="stacked"
              />
            ))}
          </section>

          {/* Charts Row */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* 30-Day Area Chart */}
            <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                    Matches per day, last 30 days
                  </h2>
                  <p className="font-body-sm text-body-sm text-[#475569]">
                    Daily completed arena runs
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-primary border border-emerald-200/60 font-label-md text-label-md">
                  Peak: 348
                </span>
              </div>

              <div className="relative w-full h-56 pt-2">
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 600 180">
                  <defs>
                    <linearGradient id="matchesAreaGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <line stroke="#cbd5e1" strokeDasharray="4 4" strokeOpacity="0.7" x1="0" x2="600" y1="30" y2="30" />
                  <line stroke="#cbd5e1" strokeDasharray="4 4" strokeOpacity="0.7" x1="0" x2="600" y1="80" y2="80" />
                  <line stroke="#cbd5e1" strokeDasharray="4 4" strokeOpacity="0.7" x1="0" x2="600" y1="130" y2="130" />
                  <path
                    d="M0,138 L20,130 L40,134 L60,122 L80,115 L100,124 L120,108 L140,98 L160,104 L180,92 L200,86 L220,95 L240,78 L260,72 L280,84 L300,68 L320,62 L340,74 L360,58 L380,64 L400,52 L420,46 L440,56 L460,42 L480,38 L500,48 L520,34 L540,40 L560,28 L580,32 L600,24 L600,170 L0,170 Z"
                    fill="url(#matchesAreaGradient)"
                  />
                  <polyline
                    fill="none"
                    points="0,138 20,130 40,134 60,122 80,115 100,124 120,108 140,98 160,104 180,92 200,86 220,95 240,78 260,72 280,84 300,68 320,62 340,74 360,58 380,64 400,52 420,46 440,56 460,42 480,38 500,48 520,34 540,40 560,28 580,32 600,24"
                    stroke="#006c49"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  />
                  <circle cx="560" cy="28" fill="#006c49" r="4" />
                  <circle cx="600" cy="24" fill="#006c49" r="4" />
                </svg>
                <div className="flex justify-between font-label-sm text-label-sm text-[#475569] mt-1">
                  <span>Day 1</span>
                  <span>Day 10</span>
                  <span>Day 20</span>
                  <span>Day 30</span>
                </div>
              </div>
            </div>

            {/* 7-Day Wins: Players vs AI Bot */}
            <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                    Wins: Players vs AI Bot
                  </h2>
                  <p className="font-body-sm text-body-sm text-[#475569]">
                    Last 7 days outcome split
                  </p>
                </div>
                <div className="flex items-center gap-3 font-label-sm text-label-sm">
                  <span className="flex items-center gap-1.5 text-primary">
                    <span className="w-2.5 h-2.5 rounded-sm bg-primary-container" />
                    Players
                  </span>
                  <span className="flex items-center gap-1.5 text-secondary">
                    <span className="w-2.5 h-2.5 rounded-sm bg-secondary-container" />
                    AI Bot
                  </span>
                </div>
              </div>

              <div className="flex-1 flex items-end justify-between gap-3 h-52 pt-4 pb-1 border-b border-slate-200">
                {ADMIN_WEEKLY_WINS.map((item) => (
                  <div key={item.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full flex items-end justify-center gap-1 h-40">
                      <div
                        className="w-3.5 bg-primary-container rounded-t"
                        style={{ height: `${item.players}%` }}
                      />
                      <div
                        className="w-3.5 bg-secondary-container rounded-t"
                        style={{ height: `${item.bot}%` }}
                      />
                    </div>
                    <span className="font-label-sm text-label-sm text-[#475569]">{item.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Users Moderation Table + Top Players */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Users</h2>
                  <p className="font-body-sm text-body-sm text-[#475569]">
                    Recent player accounts and moderation controls
                  </p>
                </div>
                <div className="relative">
                  <span className="material-symbols-outlined text-[18px] text-[#475569] absolute left-3 top-1/2 -translate-y-1/2">
                    search
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter username or email..."
                    className="pl-9 pr-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#0F172A] placeholder:text-slate-400 font-body-sm text-body-sm focus:border-primary focus:ring-0 w-full sm:w-64"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[#475569] font-label-md text-label-md">
                      <th className="py-3 pr-4">Username</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Level</th>
                      <th className="py-3 px-4">Games</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-body-sm text-body-sm">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 pr-4 font-label-lg text-label-lg text-[#0F172A]">
                          {user.username}
                        </td>
                        <td className="py-3 px-4 text-[#475569]">{user.email}</td>
                        <td className="py-3 px-4 text-[#0F172A]">{user.level}</td>
                        <td className="py-3 px-4 text-[#0F172A]">{user.games}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-lg border font-label-sm text-label-sm ${
                              user.status === 'Active'
                                ? 'bg-emerald-50 text-primary border-emerald-200/60'
                                : 'bg-red-50 text-error border-red-200/60'
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleBanUser(user.id)}
                              className={`px-2.5 py-1 rounded-lg font-label-sm text-label-sm transition-colors ${
                                user.status === 'Active'
                                  ? 'bg-red-50 text-error hover:bg-red-100'
                                  : 'bg-emerald-50 text-primary hover:bg-emerald-100'
                              }`}
                            >
                              {user.status === 'Active' ? 'Ban' : 'Unban'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Players Card */}
            <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Top players</h2>
                  <p className="font-body-sm text-body-sm text-[#475569]">
                    Highest win rate this season
                  </p>
                </div>
                <span className="material-symbols-outlined text-[20px] text-primary">
                  leaderboard
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {ADMIN_TOP_PLAYERS.map((player) => (
                  <div
                    key={player.rank}
                    className={`flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 ${
                      player.rank === 1 ? 'border-l-2 border-l-primary' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-headline-sm text-headline-sm w-5 ${
                          player.rank === 1 ? 'text-primary' : 'text-[#475569]'
                        }`}
                      >
                        {player.rank}
                      </span>
                      <div>
                        <div className="font-label-lg text-label-lg text-[#0F172A]">
                          {player.name}
                        </div>
                        <div className="font-body-sm text-body-sm text-[#475569]">{player.meta}</div>
                      </div>
                    </div>
                    <span
                      className={`font-label-lg text-label-lg ${
                        player.rank === 1 ? 'text-primary' : 'text-[#0F172A]'
                      }`}
                    >
                      {player.winRate}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

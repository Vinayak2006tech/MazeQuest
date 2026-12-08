import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import StatCard from '../components/StatCard';
import { ADMIN_WEEKLY_WINS } from '../assets/mockData';
import { API_BASE_URL, getAuth, clearAuth } from '../utils/auth';

/**
 * AdminPage (Route: "/admin")
 * Admin Overview page showing live MongoDB KPIs, charts, and Top Players.
 */
export default function AdminPage() {
  const navigate = useNavigate();
  const token = getAuth()?.token;

  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    bannedUsers: 0,
    usersLast7Days: 0,
  });
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const fetchOverview = useCallback(async () => {
    if (!token) return;
    setError('');
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [statsRes, usersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/stats`, { headers }),
        fetch(`${API_BASE_URL}/api/admin/users?page=1&limit=50`, { headers }),
      ]);

      if (
        statsRes.status === 401 ||
        statsRes.status === 403 ||
        usersRes.status === 401 ||
        usersRes.status === 403
      ) {
        clearAuth();
        navigate('/admin/login', { replace: true });
        return;
      }

      const statsData = await statsRes.json();
      const usersData = await usersRes.json();
      if (statsRes.ok) setStats(statsData);
      if (usersRes.ok) setUsers(usersData.users || []);
    } catch {
      setError('Unable to reach server.');
    }
  }, [navigate, token]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const kpiCards = [
    { id: 'total', label: 'Total users', value: String(stats.totalUsers), badge: 'All time', badgeTone: 'primary', icon: 'group' },
    { id: 'active', label: 'Active users', value: String(stats.activeUsers), badge: 'Online', badgeTone: 'primary', icon: 'verified_user' },
    { id: 'banned', label: 'Banned users', value: String(stats.bannedUsers), badge: 'Restricted', badgeTone: 'error', icon: 'block' },
    { id: 'recent', label: 'New (7 days)', value: String(stats.usersLast7Days), badge: 'Recent', badgeTone: 'secondary', icon: 'person_add' },
  ];

  const topPlayers = [...users]
    .sort((a, b) => (b.wins || 0) - (a.wins || 0) || (b.xp || 0) - (a.xp || 0))
    .slice(0, 5);

  return (
    <AdminLayout
      title="Overview"
      subtitle="Live MongoDB telemetry, player activity, and match analytics"
      onRefresh={fetchOverview}
    >
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-error font-body-md">
          {error}
        </div>
      )}

      {/* 4 Live KPI Stat Cards */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {kpiCards.map((stat) => (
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
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                Matches per day, last 30 days
              </h2>
              <p className="font-body-sm text-body-sm text-[#475569]">
                Daily completed arena runs
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-primary border border-emerald-200/60 font-label-md text-label-md shrink-0">
              Peak: 348
            </span>
          </div>

          <div className="relative w-full h-48 sm:h-56 pt-2">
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

        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                Wins: Players vs AI Bot
              </h2>
              <p className="font-body-sm text-body-sm text-[#475569]">
                Last 7 days outcome split
              </p>
            </div>
            <div className="flex items-center gap-3 font-label-sm text-label-sm shrink-0">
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

          <div className="flex-1 flex items-end justify-between gap-2 sm:gap-3 h-48 pt-4 pb-1 border-b border-slate-200">
            {ADMIN_WEEKLY_WINS.map((item) => (
              <div key={item.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1 h-36">
                  <div
                    className="w-3 sm:w-3.5 bg-primary-container rounded-t"
                    style={{ height: `${item.players}%` }}
                  />
                  <div
                    className="w-3 sm:w-3.5 bg-secondary-container rounded-t"
                    style={{ height: `${item.bot}%` }}
                  />
                </div>
                <span className="font-label-sm text-label-sm text-[#475569]">{item.day}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Players Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Top Players</h2>
            <p className="font-body-sm text-body-sm text-[#475569]">
              Highest wins in MongoDB
            </p>
          </div>
          <span className="material-symbols-outlined text-[20px] text-primary">leaderboard</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {topPlayers.length === 0 ? (
            <p className="text-body-sm text-[#64748B] col-span-full py-4 text-center">
              No players yet.
            </p>
          ) : (
            topPlayers.map((player, idx) => {
              const rate =
                player.gamesPlayed > 0
                  ? `${Math.round((player.wins / player.gamesPlayed) * 100)}%`
                  : '0%';
              return (
                <div
                  key={player._id}
                  className={`flex items-center justify-between p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 ${
                    idx === 0 ? 'border-l-2 border-l-primary' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-headline-sm text-headline-sm w-5 shrink-0 ${
                        idx === 0 ? 'text-primary' : 'text-[#475569]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-label-lg text-label-lg text-[#0F172A] truncate">
                        {player.username}
                      </div>
                      <div className="font-body-sm text-body-sm text-[#475569]">
                        Lv. {player.level} • {player.wins} wins
                      </div>
                    </div>
                  </div>
                  <span className="font-label-lg text-label-lg text-primary shrink-0">{rate}</span>
                </div>
              );
            })
          )}
        </div>
      </section>
    </AdminLayout>
  );
}

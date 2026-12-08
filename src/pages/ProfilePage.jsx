import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import Footer from '../components/Footer';
import AddFriendModal from '../components/AddFriendModal';
import {
  getAuth,
  getUserAvatar,
  formatSeconds,
  refreshCurrentUser,
} from '../utils/auth';

/**
 * ProfilePage (Route: "/profile")
 * Displays the logged-in user's own profile, XP progress, 8 telemetry StatCards,
 * dynamically unlocked achievements, and personal match history from MongoDB.
 */
export default function ProfilePage() {
  const [user, setUser] = useState(() => getAuth()?.user || null);
  const [username, setUsername] = useState(user?.username || 'Runner');
  const [soundOn, setSoundOn] = useState(true);
  const [controls, setControls] = useState('WASD');
  const [savedNotice, setSavedNotice] = useState(false);
  const [friendsOpen, setFriendsOpen] = useState(false);

  useEffect(() => {
    refreshCurrentUser().then((fresh) => {
      if (fresh) {
        setUser(fresh);
        setUsername(fresh.username);
      }
    });
  }, []);

  const level = user?.level ?? 1;
  const xp = user?.xp ?? 0;
  const xpIntoLevel = xp % 500;
  const xpPercent = Math.round((xpIntoLevel / 500) * 100);
  const gamesPlayed = user?.gamesPlayed ?? 0;
  const wins = user?.wins ?? 0;
  const losses = user?.losses ?? 0;
  const streak = user?.streak ?? 0;
  const winRate = gamesPlayed > 0 ? `${((wins / gamesPlayed) * 100).toFixed(1)}%` : '0%';
  const bestTime = formatSeconds(user?.bestTime ?? null);
  const matchHistory = user?.matchHistory || [];

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Just now';

  const profileStats = [
    { id: 'games', label: 'Games played', value: String(gamesPlayed), icon: 'sports_esports', tone: 'primary' },
    { id: 'wins', label: 'Wins', value: String(wins), icon: 'emoji_events', tone: 'primary' },
    { id: 'losses', label: 'Losses', value: String(losses), icon: 'close', tone: 'error' },
    { id: 'winrate', label: 'Win rate', value: winRate, icon: 'trending_up', tone: 'primary' },
    { id: 'best', label: 'Best time', value: bestTime, icon: 'bolt', tone: 'secondary' },
    { id: 'coins', label: 'Coins', value: String(user?.coins ?? 0), icon: 'monetization_on', tone: 'neutral' },
    { id: 'xp', label: 'Total XP', value: xp.toLocaleString(), icon: 'auto_awesome', tone: 'primary' },
    { id: 'streak', label: 'Current streak', value: `${streak} Wins`, icon: 'local_fire_department', tone: 'primary' },
  ];

  // Achievements unlock dynamically based on the user's real stats
  const achievements = [
    { id: 'a1', title: 'First Escape', unlocked: wins >= 1, accent: 'primary', icon: 'directions_run' },
    { id: 'a2', title: 'Beat the Bot', unlocked: wins >= 1, accent: 'secondary', icon: 'smart_toy' },
    { id: 'a3', title: 'Speedrunner', unlocked: user?.bestTime !== null && user?.bestTime <= 45, accent: 'primary', icon: 'speed' },
    { id: 'a4', title: '10 Wins', unlocked: wins >= 10, accent: 'primary', icon: 'workspace_premium' },
    { id: 'a5', title: '5 Games', unlocked: gamesPlayed >= 5, accent: 'secondary', icon: 'nights_stay' },
    { id: 'a6', title: 'Hot Streak', unlocked: streak >= 3, accent: 'primary', icon: 'shield' },
    { id: 'a7', title: 'Maze Master', unlocked: level >= 5, accent: 'primary', icon: 'explore' },
    { id: 'a8', title: 'Grand Champion', unlocked: wins >= 50, accent: 'secondary', icon: 'crown' },
  ];
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const handleSave = (e) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col sci-fi-grid">
      <Navbar variant="app" />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Profile Header Card */}
        <section className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border-2 border-primary shadow-sm shrink-0 bg-slate-100">
                <img
                  alt={username}
                  className="w-full h-full object-cover"
                  src={getUserAvatar(username)}
                />
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="font-headline-lg text-headline-lg text-[#0F172A]">{username}</h1>
                  <span className="px-3 py-1 rounded-lg bg-primary/10 border border-primary/30 text-primary font-label-md text-label-md">
                    Level {level}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-[#475569] font-body-sm text-body-sm">
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      calendar_today
                    </span>
                    Joined {joinedDate}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      mail
                    </span>
                    {user?.email || 'player@mazequest.io'}
                  </span>
                </div>

                {/* XP Progress Bar */}
                <div className="pt-1 max-w-xs">
                  <div className="flex justify-between font-label-sm text-label-sm text-[#475569] mb-1">
                    <span>Level XP Progress</span>
                    <span className="text-primary">{xpIntoLevel} / 500 XP</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${xpPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start md:self-center">
              <button
                type="button"
                onClick={() => setFriendsOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-primary text-[#0F172A] hover:text-primary font-label-lg text-label-lg transition-all duration-200 flex items-center gap-2 shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">person_add</span>
                <span>Add Friend ({user?.friends?.length || 0})</span>
              </button>
            </div>
          </div>
        </section>

        {/* Stats Grid (8 Cards) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Tactical Telemetry</h2>
            <span className="font-label-sm text-label-sm text-[#475569] uppercase tracking-wider">
              Season 4
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {profileStats.map((stat) => (
              <StatCard
                key={stat.id}
                label={stat.label}
                value={stat.value}
                icon={stat.icon}
                tone={stat.tone}
                layout="stacked"
              />
            ))}
          </div>
        </section>

        {/* Achievements Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Achievements</h2>
            <span className="font-label-md text-label-md text-primary">
              {unlockedCount} / {achievements.length} Unlocked
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {achievements.map((item) => {
              if (!item.unlocked) {
                return (
                  <div
                    key={item.id}
                    className="bg-[#F1F5F9] border border-slate-200 rounded-xl p-4 flex items-center gap-3.5 opacity-75"
                  >
                    <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[#64748B] text-[24px]">
                        {item.icon}
                      </span>
                    </div>
                    <div>
                      <p className="font-label-lg text-label-lg text-[#475569]">{item.title}</p>
                      <p className="font-body-sm text-body-sm text-[#64748B]">Locked</p>
                    </div>
                  </div>
                );
              }

              const isSecondary = item.accent === 'secondary';
              return (
                <div
                  key={item.id}
                  className={`bg-white border shadow-sm rounded-xl p-4 flex items-center gap-3.5 ${
                    isSecondary ? 'border-secondary/30' : 'border-primary/30'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 ${
                      isSecondary
                        ? 'bg-secondary/10 border-secondary/25 text-secondary'
                        : 'bg-primary/10 border-primary/25 text-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[24px]">{item.icon}</span>
                  </div>
                  <div>
                    <p className="font-label-lg text-label-lg text-[#0F172A]">{item.title}</p>
                    <p
                      className={`font-body-sm text-body-sm ${
                        isSecondary ? 'text-secondary' : 'text-primary'
                      }`}
                    >
                      Unlocked
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Match History + Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Match History</h2>
              <span className="font-label-sm text-label-sm text-[#475569]">
                {matchHistory.length} Recorded
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F1F5F9] font-label-md text-label-md text-[#475569]">
                    <th className="py-3.5 px-6">Date</th>
                    <th className="py-3.5 px-4">Maze size</th>
                    <th className="py-3.5 px-4">Opponents</th>
                    <th className="py-3.5 px-4">Result</th>
                    <th className="py-3.5 px-6 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-body-md text-body-md">
                  {matchHistory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#64748B]">
                        No matches played yet. Jump into a maze to record your first run!
                      </td>
                    </tr>
                  ) : (
                    matchHistory.map((row, idx) => (
                      <tr key={idx} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-4 px-6 text-[#475569]">{row.date}</td>
                        <td className="py-4 px-4 text-[#0F172A]">{row.size}</td>
                        <td className="py-4 px-4 text-[#0F172A]">{row.opponents}</td>
                        <td className="py-4 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg font-label-md text-label-md ${
                              row.result === 'Escaped'
                                ? 'bg-primary/10 text-primary'
                                : 'bg-error/10 text-error'
                            }`}
                          >
                            {row.result}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right font-label-lg text-label-lg text-[#0F172A]">
                          {row.time}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Settings Card */}
          <section className="lg:col-span-4 bg-white border border-slate-200 shadow-sm rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Settings</h2>
              <span className="material-symbols-outlined text-[#475569] text-[20px]">tune</span>
            </div>

            <form className="space-y-4" onSubmit={handleSave}>
              <div className="space-y-1.5">
                <label className="block font-label-md text-label-md text-[#475569]" htmlFor="usernameInput">
                  Username
                </label>
                <input
                  id="usernameInput"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-xl px-3.5 py-2.5 text-[#0F172A] font-body-md text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="font-label-lg text-label-lg text-[#0F172A]">Sound effects</p>
                  <p className="font-body-sm text-body-sm text-[#475569]">In-game audio &amp; alerts</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={soundOn}
                  onClick={() => setSoundOn((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                    soundOn ? 'bg-primary' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                      soundOn ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="space-y-2 pt-1">
                <span className="block font-label-md text-label-md text-[#475569]">Controls</span>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#F1F5F9] border border-slate-200 rounded-xl">
                  {['WASD', 'Arrows'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setControls(opt)}
                      className={`py-2 rounded-lg font-label-md text-label-md transition-all ${
                        controls === opt
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-label-lg text-label-lg shadow-sm transition-colors mt-2"
              >
                {savedNotice ? 'Preferences Saved!' : 'Save preferences'}
              </button>
            </form>
          </section>
        </div>
      </main>

      <Footer />

      <AddFriendModal
        isOpen={friendsOpen}
        onClose={() => setFriendsOpen(false)}
        user={user}
        onUserUpdate={setUser}
      />
    </div>
  );
}

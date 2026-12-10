import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import DemoModal from '../components/DemoModal';
import AddFriendModal from '../components/AddFriendModal';
import {
  getAuth,
  getUserAvatar,
  refreshCurrentUser,
  addFriend,
} from '../utils/auth';

/**
 * DashboardPage (Route: "/dashboard")
 * Clean Nightmare Mode 3D Maze frosted-glass dashboard interface.
 */
export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [user, setUser] = useState(() => getAuth()?.user || null);
  const [demoOpen, setDemoOpen] = useState(false);
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [difficulty, setDifficulty] = useState('Medium');

  useEffect(() => {
    refreshCurrentUser().then((fresh) => {
      if (fresh) setUser(fresh);
    });
  }, []);

  // If someone opens a ?addFriend=<username> link, add that friend automatically
  useEffect(() => {
    const friendToAdd = searchParams.get('addFriend');
    if (friendToAdd) {
      addFriend(friendToAdd).then((res) => {
        if (res.ok && res.user) {
          setUser(res.user);
        }
        setFriendsOpen(true);
        setSearchParams({}, { replace: true });
      });
    }
  }, [searchParams, setSearchParams]);

  const username = user?.username || 'Runner';
  const level = user?.level ?? 1;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="app" />

      {/* Full-Bleed Isometric 3D Maze Dashboard Interface */}
      <main
        className="relative flex-1 w-full flex items-center overflow-hidden"
        style={{
          backgroundImage: "url('/dashboard-hero-bg.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Subtle edge vignette for crisp contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/40 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="max-w-lg bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
            {/* Logged-in Player Pill + Add Friend */}
            <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-200/80">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  alt={username}
                  className="w-10 h-10 rounded-xl object-cover border border-emerald-200 bg-slate-100 shrink-0"
                  src={getUserAvatar(username)}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-label-lg text-label-lg text-[#0F172A] truncate">
                      {username}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-primary font-label-sm text-label-sm">
                      Level {level}
                    </span>
                  </div>
                  <span className="font-body-sm text-body-sm text-[#475569]">
                    SEASON 04 • Tactical Division
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFriendsOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:border-primary text-[#0F172A] hover:text-primary font-label-md text-label-md transition-colors shrink-0 shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">person_add</span>
                <span>Add Friend</span>
              </button>
            </div>

            {/* Headline */}
            <h1 className="font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg text-[#0F172A] leading-tight">
              Find the exit.
              <br />
              <span className="text-[#10B981]">Beat the bot.</span>
            </h1>

            <p className="font-body-lg text-body-lg text-[#475569] mt-4">
              Race real players and an AI opponent through glowing mazes in real time.
            </p>

            {/* Difficulty Selector Badge Row */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="font-label-sm text-label-sm text-[#475569] uppercase tracking-wider mr-1">
                Mode:
              </span>
              {['Easy', 'Medium', 'Hard', 'Nightmare'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setDifficulty(mode)}
                  className={`px-3 py-1 rounded-full font-label-sm text-label-sm uppercase tracking-wider border transition-colors ${
                    difficulty === mode
                      ? mode === 'Nightmare'
                        ? 'bg-red-50 border-red-300 text-error'
                        : 'bg-emerald-50 border-primary text-primary'
                      : 'bg-white border-slate-200 text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                to="/lobby"
                state={{ difficulty }}
                variant="primary"
                size="lg"
                icon="play_arrow"
                iconPosition="left"
              >
                Play
              </Button>
              <Button
                variant="secondary"
                size="lg"
                icon="play_arrow"
                iconPosition="left"
                onClick={() => setDemoOpen(true)}
              >
                Watch Demo
              </Button>
            </div>
          </div>
        </div>
      </main>

      <DemoModal isOpen={demoOpen} onClose={() => setDemoOpen(false)} />
      <AddFriendModal
        isOpen={friendsOpen}
        onClose={() => setFriendsOpen(false)}
        user={user}
        onUserUpdate={setUser}
      />
    </div>
  );
}

import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import LeaderboardTable from '../components/LeaderboardTable';
import Footer from '../components/Footer';
import { LEADERBOARD_ENTRIES } from '../assets/mockData';

/**
 * LeaderboardPage (Route: "/leaderboard")
 * Features timeframe filter tabs, maze size filter chips,
 * Top 3 Podium cards, and the reusable LeaderboardTable component.
 */
export default function LeaderboardPage() {
  const [timeframe, setTimeframe] = useState('all');
  const [mazeSize, setMazeSize] = useState('All');

  const filteredRows =
    mazeSize === 'All'
      ? LEADERBOARD_ENTRIES
      : LEADERBOARD_ENTRIES.filter((entry) => entry.mazeSize === mazeSize);

  const topThree = LEADERBOARD_ENTRIES.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col sci-fi-grid">
      <Navbar variant="app" />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
        {/* Header & Filter Controls */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined text-[20px]">emoji_events</span>
              <span className="font-label-md text-label-md uppercase tracking-widest">
                Seasonal Standings
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-[#0F172A]">
              Global Leaderboard
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Timeframe Filter Tabs */}
            <div
              aria-label="Timeframe filter"
              role="tablist"
              className="inline-flex p-1 rounded-xl bg-[#F1F5F9] border border-slate-200"
            >
              {[
                { id: 'all', label: 'All time' },
                { id: 'week', label: 'This week' },
                { id: 'today', label: 'Today' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={timeframe === tab.id}
                  onClick={() => setTimeframe(tab.id)}
                  className={`px-4 py-1.5 rounded-lg font-label-lg text-label-lg transition-all duration-200 ${
                    timeframe === tab.id
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Maze Size Filter Chips */}
            <div aria-label="Maze size filter" role="group" className="inline-flex items-center gap-2">
              <span className="font-label-md text-label-md text-[#475569] mr-1">Maze:</span>
              {['All', '15x15', '25x25', '35x35'].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setMazeSize(size)}
                  className={`px-3 py-1.5 rounded-lg font-label-md text-label-md border transition-all duration-200 ${
                    mazeSize === size
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-slate-200 bg-white text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Top 3 Podium */}
        <section aria-label="Top 3 Players Podium" className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-2">
          {/* #2 Place (Left) */}
          <article className="order-2 md:order-1 bg-white border border-slate-200 shadow-sm rounded-xl p-6 flex flex-col items-center text-center gap-4 relative">
            <div className="absolute -top-3 px-3 py-0.5 rounded-full bg-slate-100 border border-slate-300 font-label-md text-label-md text-slate-700">
              #2
            </div>
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 silver-ring p-0.5 bg-slate-50">
              <img
                alt={topThree[1].player}
                className="w-full h-full object-cover rounded-full"
                src={topThree[1].avatar}
              />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">{topThree[1].player}</h2>
              <span className="font-body-sm text-body-sm text-[#475569]">{topThree[1].points} pts</span>
            </div>
            <div className="w-full pt-3 border-t border-slate-100 flex justify-between items-center">
              <span className="font-label-md text-label-md text-[#475569]">Best time</span>
              <span className="font-headline-sm text-headline-sm text-primary">{topThree[1].bestTime}</span>
            </div>
          </article>

          {/* #1 Place (Center Gold Glow) */}
          <article className="order-1 md:order-2 bg-white border rounded-xl p-6 md:pb-8 flex flex-col items-center text-center gap-4 relative gold-glow">
            <div className="absolute -top-3.5 px-4 py-1 rounded-full bg-amber-50 border gold-ring flex items-center gap-1.5 font-label-md text-label-md gold-text">
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                workspace_premium
              </span>
              <span>#1</span>
            </div>
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 gold-ring p-0.5 bg-amber-50/50 mt-1">
              <img
                alt={topThree[0].player}
                className="w-full h-full object-cover rounded-full"
                src={topThree[0].avatar}
              />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-headline-md text-headline-md text-[#0F172A]">{topThree[0].player}</h2>
              <span className="font-body-md text-body-md gold-text font-medium">{topThree[0].points} pts</span>
            </div>
            <div className="w-full pt-3 border-t border-slate-100 flex justify-between items-center">
              <span className="font-label-md text-label-md text-[#475569]">Best time</span>
              <span className="font-headline-sm text-headline-sm text-primary">{topThree[0].bestTime}</span>
            </div>
          </article>

          {/* #3 Place (Right) */}
          <article className="order-3 bg-white border border-slate-200 shadow-sm rounded-xl p-6 flex flex-col items-center text-center gap-4 relative">
            <div className="absolute -top-3 px-3 py-0.5 rounded-full bg-orange-50 border border-orange-300 font-label-md text-label-md text-orange-800">
              #3
            </div>
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 bronze-ring p-0.5 bg-orange-50/30">
              <img
                alt={topThree[2].player}
                className="w-full h-full object-cover rounded-full"
                src={topThree[2].avatar}
              />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">{topThree[2].player}</h2>
              <span className="font-body-sm text-body-sm text-[#475569]">{topThree[2].points} pts</span>
            </div>
            <div className="w-full pt-3 border-t border-slate-100 flex justify-between items-center">
              <span className="font-label-md text-label-md text-[#475569]">Best time</span>
              <span className="font-headline-sm text-headline-sm text-primary">{topThree[2].bestTime}</span>
            </div>
          </article>
        </section>

        {/* Rankings Table */}
        <LeaderboardTable rows={filteredRows} />
      </main>

      <Footer />
    </div>
  );
}

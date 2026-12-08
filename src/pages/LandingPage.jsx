import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import PlayerMarker from '../components/PlayerMarker';
import DemoModal from '../components/DemoModal';
import Footer from '../components/Footer';

/**
 * LandingPage (Route: "/")
 * Public entry point featuring the 3D isometric maze preview,
 * 3-column feature highlights, and "How it works" 3-step guide.
 */
export default function LandingPage() {
  const [demoOpen, setDemoOpen] = useState(false);
  // 6x6 isometric preview maze layout: 0 = path, 1 = wall, 2 = exit, 3 = player, 4 = AI bot
  const previewCells = [
    0, 0, 1, 0, 0, 2,
    1, 3, 1, 0, 1, 0,
    0, 0, 0, 1, 0, 0,
    0, 1, 0, 4, 1, 0,
    1, 0, 1, 0, 0, 1,
    0, 0, 0, 1, 0, 0,
  ];

  return (
    <div className="min-h-screen flex flex-col sci-fi-grid">
      <Navbar variant="landing" />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-margin pt-space-xl pb-space-xl md:pt-16 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
            {/* Left Column: Headline & CTAs */}
            <div className="lg:col-span-6 flex flex-col gap-space-lg">
              <div className="inline-flex items-center gap-space-sm self-start px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                  Real-Time Tactical Escape
                </span>
              </div>

              <h1 className="font-display-lg-mobile text-display-lg-mobile md:font-display-lg md:text-display-lg text-[#0F172A]">
                Find the exit. Beat the bot.
              </h1>

              <p className="font-body-lg text-body-lg text-[#475569] max-w-xl">
                Race real players and an AI opponent through randomly generated mazes in real time.
              </p>

              <div className="flex flex-wrap items-center gap-space-md pt-space-xs">
                <Button to="/dashboard" variant="primary" size="lg" icon="arrow_forward">
                  Play Now
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  icon="play_circle"
                  iconPosition="left"
                  onClick={() => setDemoOpen(true)}
                >
                  Watch Demo
                </Button>
              </div>
            </div>

            {/* Right Column: 3D Isometric Maze Preview */}
            <div className="lg:col-span-6">
              <div className="relative bg-white border border-slate-200 rounded-xl p-space-lg md:p-space-xl overflow-hidden shadow-lg shadow-slate-200/60">
                {/* HUD Top Overlay */}
                <div className="flex items-center justify-between mb-space-md relative z-10">
                  <div className="flex items-center gap-space-sm">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-primary font-label-sm text-label-sm border border-emerald-200">
                      PLAYER: YOU
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-secondary font-label-sm text-label-sm border border-purple-200">
                      A* BOT: ACTIVE
                    </span>
                  </div>
                  <span className="font-headline-sm text-headline-sm text-[#0F172A] tabular-nums">
                    00:42
                  </span>
                </div>

                {/* Isometric Maze Plane */}
                <div className="iso-maze-container h-72 md:h-80 flex items-center justify-center relative">
                  <div className="iso-maze-plane w-56 h-56 md:w-64 md:h-64 bg-bg-secondary border-2 border-slate-300 grid grid-cols-6 grid-rows-6 gap-1 p-2 shadow-xl">
                    {previewCells.map((cell, idx) => {
                      if (cell === 1) {
                        return <div key={idx} className="bg-slate-300 rounded-sm" />;
                      }
                      if (cell === 2) {
                        return (
                          <div
                            key={idx}
                            className="bg-emerald-100 border border-primary rounded-sm flex items-center justify-center"
                          >
                            <span className="font-label-sm text-label-sm text-primary font-bold">
                              EXIT
                            </span>
                          </div>
                        );
                      }
                      if (cell === 3) {
                        return (
                          <div
                            key={idx}
                            className="bg-white rounded-sm flex items-center justify-center relative"
                          >
                            <PlayerMarker type="player" size="md" label="You" />
                          </div>
                        );
                      }
                      if (cell === 4) {
                        return (
                          <div
                            key={idx}
                            className="bg-white rounded-sm flex items-center justify-center relative"
                          >
                            <PlayerMarker type="bot" size="md" label="AI Bot" />
                          </div>
                        );
                      }
                      return <div key={idx} className="bg-white rounded-sm" />;
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Column Feature Row */}
        <section className="max-w-7xl mx-auto px-margin py-space-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
            <div className="bg-white border border-slate-200 rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm hover:border-primary/50 transition-colors duration-200">
              <div className="w-11 h-11 rounded-lg bg-bg-secondary border border-slate-200 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined">sports_esports</span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                Real-time multiplayer
              </h2>
              <p className="font-body-md text-body-md text-[#475569]">
                Compete head-to-head with friends or global challengers in low-latency, synchronized maze lobbies.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm hover:border-secondary/50 transition-colors duration-200">
              <div className="w-11 h-11 rounded-lg bg-bg-secondary border border-slate-200 flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined">smart_toy</span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                A* powered AI bot
              </h2>
              <p className="font-body-md text-body-md text-[#475569]">
                Test your spatial reflexes against an adaptive A* pathfinding bot that calculates optimal routes in real time.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm hover:border-primary/50 transition-colors duration-200">
              <div className="w-11 h-11 rounded-lg bg-bg-secondary border border-slate-200 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined">leaderboard</span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                Global leaderboard
              </h2>
              <p className="font-body-md text-body-md text-[#475569]">
                Track your fastest escape times, win streaks, and seasonal rankings against top MazeQuest runners.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="max-w-7xl mx-auto px-margin py-space-xl md:py-20">
          <div className="mb-space-xl">
            <h2 className="font-headline-lg text-headline-lg text-[#0F172A]">How it works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
            <div className="bg-white border border-slate-200 rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm">
              <span className="font-headline-lg text-headline-lg text-primary">01</span>
              <h3 className="font-headline-sm text-headline-sm text-[#0F172A]">
                Create or join a room
              </h3>
              <p className="font-body-md text-body-md text-[#475569]">
                Spin up a private match with a room code or jump straight into an open public lobby.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm">
              <span className="font-headline-lg text-headline-lg text-primary">02</span>
              <h3 className="font-headline-sm text-headline-sm text-[#0F172A]">
                Race through the maze
              </h3>
              <p className="font-body-md text-body-md text-[#475569]">
                Navigate procedurally generated corridors, outmaneuver opponents, and beat the AI bot to the exit.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm">
              <span className="font-headline-lg text-headline-lg text-primary">03</span>
              <h3 className="font-headline-sm text-headline-sm text-[#0F172A]">
                Climb the leaderboard
              </h3>
              <p className="font-body-md text-body-md text-[#475569]">
                Earn rating points for every escape and cement your name at the top of the global standings.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <DemoModal isOpen={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}

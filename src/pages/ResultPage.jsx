import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Button from '../components/Button';
import { MATCH_RESULT_STANDINGS } from '../assets/mockData';

/**
 * ResultPage (Route: "/result")
 * Post-match summary modal card with Victory/Defeat state from GameplayPage,
 * Final Standings table, telemetry cards, XP bar, and Play Again / Back to Lobby actions.
 */
export default function ResultPage() {
  const location = useLocation();
  const initialVictory = location.state?.outcome ? location.state.outcome === 'win' : true;
  const [isVictory, setIsVictory] = useState(initialVictory);

  return (
    <div className="bg-bg-primary text-[#0F172A] min-h-screen flex items-center justify-center p-4 md:p-6 relative overflow-x-hidden sci-fi-grid">
      {/* Ambient Background Blurs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-container/15 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
      </div>

      <main className="relative z-10 w-full max-w-2xl bg-surface-card border border-slate-200 rounded-xl p-6 md:p-8 shadow-xl">
        {/* Header with Victory / Defeat toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl border flex items-center justify-center ${
                isVictory
                  ? 'bg-primary/10 border-primary/30 text-primary'
                  : 'bg-error-container/60 border-error/30 text-error'
              }`}
            >
              <span
                className="material-symbols-outlined text-3xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {isVictory ? 'emoji_events' : 'smart_toy'}
              </span>
            </div>
            <div>
              <h1
                className={`font-headline-lg text-headline-lg ${
                  isVictory ? 'text-primary' : 'text-error'
                }`}
              >
                {isVictory ? 'You Escaped!' : 'AI Bot Won'}
              </h1>
              <p className="font-body-sm text-body-sm text-[#475569]">
                Sector 7G • Ranked Match #4092
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsVictory((prev) => !prev)}
            className="self-start sm:self-center inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-error-container/60 border border-error/30 text-error font-label-md text-label-md hover:bg-error-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">smart_toy</span>
            <span>{isVictory ? 'Preview: AI Bot Won' : 'Preview: You Escaped!'}</span>
          </button>
        </div>

        {/* Final Standings Table */}
        <section className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Final Standings</h2>
            <span className="font-label-sm text-label-sm text-[#475569] uppercase tracking-wider">
              {MATCH_RESULT_STANDINGS.length} Players
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-bg-primary">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[#475569] font-label-sm text-label-sm">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-4 text-right">Finish Time</th>
                  <th className="py-3 px-4 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-body-md text-body-md">
                {MATCH_RESULT_STANDINGS.map((row) => (
                  <tr
                    key={row.rank}
                    className={
                      row.isYou
                        ? 'bg-primary/10 border-l-4 border-l-primary'
                        : 'hover:bg-slate-100/70 transition-colors'
                    }
                  >
                    <td
                      className={`py-3 px-4 font-headline-sm text-headline-sm ${
                        row.isYou
                          ? 'text-primary'
                          : row.isBot
                          ? 'text-secondary'
                          : 'text-[#475569]'
                      }`}
                    >
                      #{row.rank}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          alt={row.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-300 bg-white"
                          src={row.avatar}
                        />
                        <div className="font-label-lg text-label-lg text-[#0F172A] flex items-center gap-2">
                          <span>{row.name}</span>
                          {row.isYou && (
                            <span className="px-1.5 py-0.5 rounded bg-primary/15 text-primary font-label-sm text-label-sm">
                              YOU
                            </span>
                          )}
                          {row.isBot && (
                            <span className="px-1.5 py-0.5 rounded bg-secondary-fixed text-secondary border border-secondary/20 font-label-sm text-label-sm">
                              BOT
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td
                      className={`py-3 px-4 text-right ${
                        row.isYou ? 'font-label-lg text-label-lg text-primary' : 'text-[#475569]'
                      }`}
                    >
                      {row.finishTime}
                    </td>
                    <td className="py-3 px-4 text-right font-label-lg text-label-lg text-[#0F172A]">
                      {row.score}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Telemetry Summary */}
        <section className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-bg-primary border border-slate-200 rounded-xl p-3.5">
            <p className="font-label-sm text-label-sm text-[#475569]">Your time</p>
            <p className="font-headline-md text-headline-md text-[#0F172A] mt-1">00:52</p>
          </div>
          <div className="bg-bg-primary border border-slate-200 rounded-xl p-3.5">
            <p className="font-label-sm text-label-sm text-[#475569]">Moves</p>
            <p className="font-headline-md text-headline-md text-[#0F172A] mt-1">187</p>
          </div>
          <div className="bg-bg-primary border border-slate-200 rounded-xl p-3.5">
            <p className="font-label-sm text-label-sm text-[#475569]">Best path length</p>
            <p className="font-headline-md text-headline-md text-[#0F172A] mt-1">142</p>
          </div>
          <div className="bg-bg-primary border border-slate-200 rounded-xl p-3.5">
            <p className="font-label-sm text-label-sm text-[#475569]">Efficiency</p>
            <p className="font-headline-md text-headline-md text-primary mt-1">76%</p>
          </div>
        </section>

        {/* XP Progress */}
        <section className="mt-6 bg-bg-primary border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label-lg text-label-lg text-primary">+120 XP</span>
            <span className="font-label-md text-label-md text-[#475569]">Level 7 to Level 8</span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300/60">
            <div
              className="h-full bg-primary-container rounded-full transition-all duration-500"
              style={{ width: '78%' }}
            />
          </div>
        </section>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Button to="/play" variant="primary" icon="replay" iconPosition="left" className="flex-1">
            Play Again
          </Button>
          <Button
            to="/lobby"
            variant="secondary"
            icon="door_open"
            iconPosition="left"
            className="flex-1"
          >
            Back to Lobby
          </Button>
        </div>
      </main>
    </div>
  );
}

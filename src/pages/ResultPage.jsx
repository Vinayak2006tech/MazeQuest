import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Button from '../components/Button';
import { getAuth, getUserAvatar, formatSeconds } from '../utils/auth';

/**
 * ResultPage (Route: "/result")
 * Displays match results using the logged-in player's real username,
 * actual elapsed time, moves, difficulty, and dynamic standings.
 */
export default function ResultPage() {
  const location = useLocation();
  const auth = getAuth();
  const user = auth?.user;

  const playerName = user?.username || 'Player';
  const playerLevel = user?.level ?? 1;
  const playerXp = user?.xp ?? 0;

  const outcome = location.state?.outcome || 'win';
  const moves = location.state?.moves ?? 0;
  const elapsedSeconds = location.state?.elapsedSeconds ?? 42;
  const difficulty = location.state?.difficulty || 'Medium';
  const mazeSize = location.state?.mazeSize || '15×15';

  const [isVictory, setIsVictory] = useState(outcome === 'win');

  const playerScore = isVictory
    ? Math.max(500, 3000 - elapsedSeconds * 20 - moves * 2)
    : Math.max(150, 900 - moves);
  const botScore = isVictory ? Math.max(400, playerScore - 270) : 2450;

  // Dynamic standings built from the real player name + AI Bot
  const standings = isVictory
    ? [
        {
          rank: 1,
          name: playerName,
          isYou: true,
          isBot: false,
          finishTime: formatSeconds(elapsedSeconds),
          score: playerScore.toLocaleString(),
          avatar: getUserAvatar(playerName),
        },
        {
          rank: 2,
          name: `AI Bot (${difficulty})`,
          isYou: false,
          isBot: true,
          finishTime: formatSeconds(elapsedSeconds + 6),
          score: botScore.toLocaleString(),
          avatar: getUserAvatar('AIBot'),
        },
      ]
    : [
        {
          rank: 1,
          name: `AI Bot (${difficulty})`,
          isYou: false,
          isBot: true,
          finishTime: formatSeconds(elapsedSeconds),
          score: botScore.toLocaleString(),
          avatar: getUserAvatar('AIBot'),
        },
        {
          rank: 2,
          name: playerName,
          isYou: true,
          isBot: false,
          finishTime: 'DNF',
          score: playerScore.toLocaleString(),
          avatar: getUserAvatar(playerName),
        },
      ];

  const xpEarned = isVictory ? 120 : 30;
  const xpPercent = Math.round(((playerXp % 500) / 500) * 100);

  return (
    <div className="bg-bg-primary text-[#0F172A] min-h-screen flex items-center justify-center p-4 md:p-6 relative overflow-x-hidden sci-fi-grid">
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-container/15 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
      </div>

      <main className="relative z-10 w-full max-w-2xl bg-surface-card border border-slate-200 rounded-xl p-6 md:p-8 shadow-xl">
        {/* Header */}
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
                {isVictory ? `${playerName} Escaped!` : 'AI Bot Won'}
              </h1>
              <p className="font-body-sm text-body-sm text-[#475569]">
                {mazeSize} Maze • {difficulty} Mode
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsVictory((prev) => !prev)}
            className="self-start sm:self-center inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-[#475569] font-label-md text-label-md hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">swap_horiz</span>
            <span>{isVictory ? 'Preview Loss' : 'Preview Win'}</span>
          </button>
        </div>

        {/* Final Standings Table */}
        <section className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Final Standings</h2>
            <span className="font-label-sm text-label-sm text-[#475569] uppercase tracking-wider">
              {standings.length} Competitors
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
                {standings.map((row) => (
                  <tr
                    key={row.rank + row.name}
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
            <p className="font-headline-md text-headline-md text-[#0F172A] mt-1">
              {formatSeconds(elapsedSeconds)}
            </p>
          </div>
          <div className="bg-bg-primary border border-slate-200 rounded-xl p-3.5">
            <p className="font-label-sm text-label-sm text-[#475569]">Moves</p>
            <p className="font-headline-md text-headline-md text-[#0F172A] mt-1">{moves}</p>
          </div>
          <div className="bg-bg-primary border border-slate-200 rounded-xl p-3.5">
            <p className="font-label-sm text-label-sm text-[#475569]">Maze size</p>
            <p className="font-headline-md text-headline-md text-[#0F172A] mt-1">{mazeSize}</p>
          </div>
          <div className="bg-bg-primary border border-slate-200 rounded-xl p-3.5">
            <p className="font-label-sm text-label-sm text-[#475569]">Difficulty</p>
            <p className="font-headline-md text-headline-md text-primary mt-1">{difficulty}</p>
          </div>
        </section>

        {/* XP Progress */}
        <section className="mt-6 bg-bg-primary border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label-lg text-label-lg text-primary">+{xpEarned} XP</span>
            <span className="font-label-md text-label-md text-[#475569]">
              Level {playerLevel} → Level {playerLevel + 1}
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300/60">
            <div
              className="h-full bg-primary-container rounded-full transition-all duration-500"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
        </section>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Button to="/game" variant="primary" icon="replay" iconPosition="left" className="flex-1">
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

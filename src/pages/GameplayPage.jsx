import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PlayerMarker from '../components/PlayerMarker';
import Button from '../components/Button';
import { recordUserMatch } from '../utils/auth';

/**
 * Difficulty presets so players can enjoy Easy, Medium, Hard, or Nightmare levels
 * instead of every match being forced into Nightmare/Extreme Hard.
 */
const DIFFICULTY_CONFIG = {
  Easy: {
    size: 11,
    seconds: 120,
    botSpeedMs: 900,
    fogRadius: null, // Full visibility
    badgeClass: 'bg-emerald-50 text-primary border-emerald-200',
    label: 'EASY • FULL VISION',
  },
  Medium: {
    size: 15,
    seconds: 90,
    botSpeedMs: 600,
    fogRadius: null, // Full visibility
    badgeClass: 'bg-sky-50 text-info border-sky-200',
    label: 'MEDIUM • STANDARD',
  },
  Hard: {
    size: 17,
    seconds: 75,
    botSpeedMs: 450,
    fogRadius: 5, // Wide 5-cell fog vision
    badgeClass: 'bg-purple-50 text-secondary border-purple-200',
    label: 'HARD • 5-CELL FOG',
  },
  Nightmare: {
    size: 21,
    seconds: 60,
    botSpeedMs: 340,
    fogRadius: 3, // Tight 3-cell fog vision
    badgeClass: 'bg-red-50 text-error border-red-200',
    label: 'NIGHTMARE • 3-CELL FOG',
  },
};

/**
 * Generates a solvable odd-dimension maze using iterative recursive backtracking.
 */
function generateMaze(size) {
  const grid = Array.from({ length: size }, () => Array(size).fill(1));
  const stack = [[1, 1]];
  grid[1][1] = 0;

  const dirs = [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ];

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const shuffled = [...dirs].sort(() => Math.random() - 0.5);
    let carved = false;

    for (const [dr, dc] of shuffled) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr > 0 && nr < size - 1 && nc > 0 && nc < size - 1 && grid[nr][nc] === 1) {
        grid[r + dr / 2][c + dc / 2] = 0;
        grid[nr][nc] = 0;
        stack.push([nr, nc]);
        carved = true;
        break;
      }
    }
    if (!carved) stack.pop();
  }

  // Open bot start corner & exit
  grid[1][size - 2] = 0;
  grid[1][size - 3] = 0;
  grid[size - 2][size - 2] = 2;
  return grid;
}

/**
 * Finds the shortest path from `start` to `goal` using BFS.
 */
function findShortestPath(grid, start, goal) {
  const queue = [[start]];
  const visited = new Set([`${start.r},${start.c}`]);
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  while (queue.length > 0) {
    const path = queue.shift();
    const curr = path[path.length - 1];
    if (curr.r === goal.r && curr.c === goal.c) return path;

    for (const [dr, dc] of dirs) {
      const nr = curr.r + dr;
      const nc = curr.c + dc;
      const key = `${nr},${nc}`;
      if (
        grid[nr] &&
        grid[nr][nc] !== undefined &&
        grid[nr][nc] !== 1 &&
        !visited.has(key)
      ) {
        visited.add(key);
        queue.push([...path, { r: nr, c: nc }]);
      }
    }
  }
  return [start];
}

/**
 * GameplayPage (Route: "/game" or "/play")
 * Scales maze size, AI bot speed, timer, and Fog of War by selected difficulty.
 */
export default function GameplayPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialDiff = DIFFICULTY_CONFIG[location.state?.difficulty]
    ? location.state.difficulty
    : 'Medium';

  const [difficulty, setDifficulty] = useState(initialDiff);
  const config = DIFFICULTY_CONFIG[difficulty];

  const startPos = useMemo(() => ({ r: 1, c: 1 }), []);
  const botStartPos = useMemo(() => ({ r: 1, c: config.size - 2 }), [config.size]);
  const exitPos = useMemo(() => ({ r: config.size - 2, c: config.size - 2 }), [config.size]);

  const mazeGrid = useMemo(() => generateMaze(config.size), [config.size]);
  const botPath = useMemo(
    () => findShortestPath(mazeGrid, botStartPos, exitPos),
    [mazeGrid, botStartPos, exitPos]
  );

  const [playerPos, setPlayerPos] = useState(startPos);
  const [botStepIndex, setBotStepIndex] = useState(0);
  const [moves, setMoves] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(config.seconds);
  const [matchOver, setMatchOver] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    `${difficulty} Mode: Reach the EXIT before the AI Bot!`
  );

  // Reset match state whenever difficulty changes
  useEffect(() => {
    setPlayerPos({ r: 1, c: 1 });
    setBotStepIndex(0);
    setMoves(0);
    setSecondsLeft(config.seconds);
    setMatchOver(false);
    setStatusMessage(`${difficulty} Mode: Reach the EXIT before the AI Bot!`);
  }, [difficulty, config.seconds]);

  const botPos = botPath[Math.min(botStepIndex, botPath.length - 1)] || botStartPos;

  // Countdown timer
  useEffect(() => {
    if (matchOver) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setMatchOver(true);
          setStatusMessage('TIME EXPIRED! Sector locked down.');
          const elapsed = config.seconds;
          recordUserMatch({
            won: false,
            elapsedSeconds: elapsed,
            size: `${config.size}×${config.size}`,
          });
          setTimeout(
            () =>
              navigate('/result', {
                state: {
                  outcome: 'loss',
                  moves,
                  elapsedSeconds: elapsed,
                  difficulty,
                  mazeSize: `${config.size}×${config.size}`,
                },
              }),
            600
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [config.seconds, config.size, matchOver, moves, navigate]);

  // AI Bot movement scaled by difficulty
  useEffect(() => {
    if (matchOver) return undefined;
    const botTimer = setInterval(() => {
      setBotStepIndex((prev) => {
        const next = prev + 1;
        if (next >= botPath.length - 1) {
          clearInterval(botTimer);
          setMatchOver(true);
          setStatusMessage('DEFEAT! The AI Bot escaped first!');
          const elapsed = Math.max(1, config.seconds - secondsLeft);
          recordUserMatch({
            won: false,
            elapsedSeconds: elapsed,
            size: `${config.size}×${config.size}`,
          });
          setTimeout(
            () =>
              navigate('/result', {
                state: {
                  outcome: 'loss',
                  moves,
                  elapsedSeconds: elapsed,
                  difficulty,
                  mazeSize: `${config.size}×${config.size}`,
                },
              }),
            650
          );
          return botPath.length - 1;
        }
        return next;
      });
    }, config.botSpeedMs);
    return () => clearInterval(botTimer);
  }, [
    botPath.length,
    config.botSpeedMs,
    config.seconds,
    config.size,
    matchOver,
    moves,
    navigate,
    secondsLeft,
  ]);

  const movePlayer = useCallback(
    (dr, dc) => {
      if (matchOver) return;
      setPlayerPos((prev) => {
        const nr = prev.r + dr;
        const nc = prev.c + dc;
        if (
          !mazeGrid[nr] ||
          mazeGrid[nr][nc] === undefined ||
          mazeGrid[nr][nc] === 1
        ) {
          return prev;
        }
        setMoves((m) => m + 1);
        if (mazeGrid[nr][nc] === 2) {
          setMatchOver(true);
          setStatusMessage('VICTORY! You escaped before the AI Bot!');
          const elapsed = Math.max(1, config.seconds - secondsLeft);
          recordUserMatch({
            won: true,
            elapsedSeconds: elapsed,
            size: `${config.size}×${config.size}`,
          });
          setTimeout(
            () =>
              navigate('/result', {
                state: {
                  outcome: 'win',
                  moves: moves + 1,
                  elapsedSeconds: elapsed,
                  difficulty,
                  mazeSize: `${config.size}×${config.size}`,
                },
              }),
            500
          );
        }
        return { r: nr, c: nc };
      });
    },
    [config.seconds, config.size, matchOver, mazeGrid, moves, navigate, secondsLeft]
  );

  // Keyboard controls (WASD & Arrow Keys)
  useEffect(() => {
    const onKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (key === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        movePlayer(-1, 0);
      } else if (key === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        movePlayer(1, 0);
      } else if (key === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        movePlayer(0, -1);
      } else if (key === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        movePlayer(0, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [movePlayer]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const isDangerTime = secondsLeft <= 10;

  return (
    <div className="min-h-screen flex flex-col sci-fi-grid">
      <Navbar variant="app" />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Top Match HUD Bar */}
        <section className="bg-white border border-slate-200 rounded-xl px-5 py-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`px-2.5 py-1 rounded-lg border font-label-sm text-label-sm ${config.badgeClass}`}
            >
              {config.label}
            </span>
            <div>
              <h1 className="font-headline-sm text-headline-sm text-[#0F172A]">
                {config.size}×{config.size} Maze Arena
              </h1>
              <p className="font-body-sm text-body-sm text-[#475569]">{statusMessage}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick Difficulty Switcher */}
            <div className="inline-flex rounded-xl bg-[#F1F5F9] p-1 border border-slate-200">
              {Object.keys(DIFFICULTY_CONFIG).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficulty(diff)}
                  className={`px-2.5 py-1 rounded-lg font-label-sm text-label-sm transition-colors ${
                    difficulty === diff
                      ? diff === 'Nightmare'
                        ? 'bg-error text-white'
                        : 'bg-primary text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>

            <div className="px-4 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-center">
              <span className="block font-label-sm text-label-sm text-[#64748B]">TIME LEFT</span>
              <span
                className={`font-headline-lg text-headline-lg tabular-nums ${
                  isDangerTime ? 'text-[#E11D48] animate-pulse' : 'text-[#0F172A]'
                }`}
              >
                {mins}:{secs}
              </span>
            </div>

            <Button to="/result" variant="danger" size="md" icon="flag">
              Abort
            </Button>
          </div>
        </section>

        {/* 12-Column Gameplay Viewport */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Columns: Interactive Maze */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col items-center gap-5">
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3 font-label-sm text-label-sm">
                <span className="inline-flex items-center gap-1.5 text-primary">
                  <PlayerMarker type="player" size="sm" pulse={false} /> You
                </span>
                <span className="inline-flex items-center gap-1.5 text-secondary">
                  <PlayerMarker type="bot" size="sm" pulse={false} /> AI Bot
                </span>
                {config.fogRadius ? (
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-[#475569] border border-slate-200">
                    FOG: {config.fogRadius}-CELL RADIUS
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-primary border border-emerald-200">
                    FULL VISIBILITY
                  </span>
                )}
              </div>
              <span className="font-label-md text-label-md text-[#475569]">
                WASD / Arrow Keys
              </span>
            </div>

            <div
              className={`w-full max-w-[560px] aspect-square border-2 border-slate-300 rounded-xl p-2 grid gap-0.5 shadow-inner ${
                config.fogRadius ? 'bg-slate-900' : 'bg-[#F1F5F9]'
              }`}
              style={{ gridTemplateColumns: `repeat(${config.size}, minmax(0, 1fr))` }}
            >
              {mazeGrid.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  const isPlayer = playerPos.r === rIdx && playerPos.c === cIdx;
                  const isBot = botPos.r === rIdx && botPos.c === cIdx;
                  const isExit = cell === 2;
                  const isWall = cell === 1;

                  const dist = Math.max(
                    Math.abs(rIdx - playerPos.r),
                    Math.abs(cIdx - playerPos.c)
                  );
                  const isVisible = !config.fogRadius || dist <= config.fogRadius;

                  if (!isVisible && !isExit) {
                    return (
                      <div
                        key={`${rIdx}-${cIdx}`}
                        className="rounded-[2px] bg-slate-900/95"
                      />
                    );
                  }

                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={`rounded-[2px] flex items-center justify-center relative ${
                        isWall
                          ? 'bg-slate-700'
                          : isExit
                          ? 'bg-emerald-100 border border-primary'
                          : 'bg-white'
                      }`}
                    >
                      {isExit && !isPlayer && !isBot && (
                        <span className="font-label-sm text-[7px] sm:text-[9px] font-bold text-primary">
                          EXIT
                        </span>
                      )}
                      {isPlayer && <PlayerMarker type="player" size="sm" label="You" />}
                      {isBot && isVisible && !isPlayer && (
                        <PlayerMarker type="bot" size="sm" label="AI Bot" />
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Mobile Touch D-Pad */}
            <div className="flex flex-col items-center gap-1.5 pt-2 lg:hidden">
              <button
                type="button"
                aria-label="Move Up"
                onClick={() => movePlayer(-1, 0)}
                className="w-12 h-11 rounded-xl bg-[#F8FAFC] border border-slate-300 flex items-center justify-center text-[#0F172A] active:bg-emerald-50 active:border-primary"
              >
                <span className="material-symbols-outlined">keyboard_arrow_up</span>
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Move Left"
                  onClick={() => movePlayer(0, -1)}
                  className="w-12 h-11 rounded-xl bg-[#F8FAFC] border border-slate-300 flex items-center justify-center text-[#0F172A] active:bg-emerald-50 active:border-primary"
                >
                  <span className="material-symbols-outlined">keyboard_arrow_left</span>
                </button>
                <button
                  type="button"
                  aria-label="Move Down"
                  onClick={() => movePlayer(1, 0)}
                  className="w-12 h-11 rounded-xl bg-[#F8FAFC] border border-slate-300 flex items-center justify-center text-[#0F172A] active:bg-emerald-50 active:border-primary"
                >
                  <span className="material-symbols-outlined">keyboard_arrow_down</span>
                </button>
                <button
                  type="button"
                  aria-label="Move Right"
                  onClick={() => movePlayer(0, 1)}
                  className="w-12 h-11 rounded-xl bg-[#F8FAFC] border border-slate-300 flex items-center justify-center text-[#0F172A] active:bg-emerald-50 active:border-primary"
                >
                  <span className="material-symbols-outlined">keyboard_arrow_right</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right 4 Columns: Radar Minimap & Live Telemetry */}
          <aside className="lg:col-span-4 flex flex-col gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                  Tactical Radar
                </h2>
                <span
                  className={`font-label-sm text-label-sm ${
                    config.fogRadius ? 'text-error' : 'text-primary'
                  }`}
                >
                  {config.fogRadius ? 'FOG ACTIVE' : 'CLEAR'}
                </span>
              </div>
              <div
                className={`w-full aspect-square max-w-[220px] mx-auto border border-slate-200 rounded-xl p-1.5 grid gap-px ${
                  config.fogRadius ? 'bg-slate-900' : 'bg-[#F8FAFC]'
                }`}
                style={{ gridTemplateColumns: `repeat(${config.size}, minmax(0, 1fr))` }}
              >
                {mazeGrid.map((row, rIdx) =>
                  row.map((cell, cIdx) => {
                    const isPlayer = playerPos.r === rIdx && playerPos.c === cIdx;
                    const isBot = botPos.r === rIdx && botPos.c === cIdx;
                    const dist = Math.max(
                      Math.abs(rIdx - playerPos.r),
                      Math.abs(cIdx - playerPos.c)
                    );
                    const isVisible = !config.fogRadius || dist <= config.fogRadius;

                    return (
                      <div
                        key={`mini-${rIdx}-${cIdx}`}
                        className={`rounded-[1px] ${
                          isPlayer
                            ? 'bg-primary'
                            : isBot && isVisible
                            ? 'bg-secondary'
                            : cell === 2
                            ? 'bg-emerald-400'
                            : !isVisible
                            ? 'bg-slate-900'
                            : cell === 1
                            ? 'bg-slate-500'
                            : 'bg-white'
                        }`}
                      />
                    );
                  })
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Match Telemetry</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <span className="block font-label-sm text-label-sm text-[#475569]">MOVES</span>
                  <span className="font-headline-md text-headline-md text-[#0F172A]">{moves}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <span className="block font-label-sm text-label-sm text-[#475569]">POSITION</span>
                  <span className="font-headline-md text-headline-md text-primary">
                    {playerPos.c},{playerPos.r}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    smart_toy
                  </span>
                  <span className="font-label-md text-label-md text-secondary">
                    AI Bot Steps Left
                  </span>
                </div>
                <span className="font-headline-sm text-headline-sm text-secondary">
                  {Math.max(0, botPath.length - 1 - botStepIndex)}
                </span>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PlayerMarker from '../components/PlayerMarker';
import Button from '../components/Button';
import { recordUserMatch } from '../utils/auth';

const MAZE_SIZE = 21; // Dense 21x21 tactical labyrinth for Extreme Hard mode
const START_POS = { r: 1, c: 1 };
const BOT_START_POS = { r: 1, c: MAZE_SIZE - 2 };
const EXIT_POS = { r: MAZE_SIZE - 2, c: MAZE_SIZE - 2 };

/**
 * Generates a solvable 21x21 maze using iterative recursive backtracking.
 * 0 = open corridor, 1 = wall, 2 = exit
 */
function generateExtremeMaze(size) {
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
    // Shuffle directions for unpredictable corridors and dead ends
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

  // Ensure bot start corner and exit are open
  grid[BOT_START_POS.r][BOT_START_POS.c] = 0;
  grid[BOT_START_POS.r][BOT_START_POS.c - 1] = 0;
  grid[EXIT_POS.r][EXIT_POS.c] = 2;
  return grid;
}

/**
 * Finds the shortest path from `start` to `goal` using BFS (optimal on unweighted grid).
 * Used by the Extreme Hard AI Bot to race relentlessly toward the exit.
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
 * EXTREME HARD MODE:
 * - 21x21 procedural maze with dense dead ends
 * - Fog of War (3-cell vision radius around your runner)
 * - Optimal pathfinding AI Bot moving every 340ms
 * - 60-second countdown timer
 */
export default function GameplayPage() {
  const navigate = useNavigate();

  const mazeGrid = useMemo(() => generateExtremeMaze(MAZE_SIZE), []);
  const botPath = useMemo(
    () => findShortestPath(mazeGrid, BOT_START_POS, EXIT_POS),
    [mazeGrid]
  );

  const [playerPos, setPlayerPos] = useState(START_POS);
  const [botStepIndex, setBotStepIndex] = useState(0);
  const [moves, setMoves] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [matchOver, setMatchOver] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    'EXTREME HARD: Fog of War active! Beat the A* Bot to (19,19) in 60s!'
  );

  const botPos = botPath[Math.min(botStepIndex, botPath.length - 1)] || BOT_START_POS;

  // 60-second high-pressure countdown timer
  useEffect(() => {
    if (matchOver) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setMatchOver(true);
          setStatusMessage('TIME EXPIRED! Sector locked down.');
          recordUserMatch({ won: false, elapsedSeconds: 60 });
          setTimeout(
            () => navigate('/result', { state: { outcome: 'loss', moves, timeLeft: 0 } }),
            600
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [matchOver, moves, navigate]);

  // Relentless AI Bot advancing along its shortest path every 340ms
  useEffect(() => {
    if (matchOver) return undefined;
    const botTimer = setInterval(() => {
      setBotStepIndex((prev) => {
        const next = prev + 1;
        if (next >= botPath.length - 1) {
          clearInterval(botTimer);
          setMatchOver(true);
          setStatusMessage('DEFEAT! The AI Bot escaped first!');
          recordUserMatch({ won: false, elapsedSeconds: Math.max(1, 60 - secondsLeft) });
          setTimeout(
            () =>
              navigate('/result', {
                state: { outcome: 'loss', moves, timeLeft: secondsLeft },
              }),
            650
          );
          return botPath.length - 1;
        }
        return next;
      });
    }, 340);
    return () => clearInterval(botTimer);
  }, [botPath.length, matchOver, moves, navigate, secondsLeft]);

  // Move player with wall collision & exit detection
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
          recordUserMatch({ won: true, elapsedSeconds: Math.max(1, 60 - secondsLeft) });
          setTimeout(
            () =>
              navigate('/result', {
                state: { outcome: 'win', moves: moves + 1, timeLeft: secondsLeft },
              }),
            500
          );
        }
        return { r: nr, c: nc };
      });
    },
    [matchOver, mazeGrid, moves, navigate, secondsLeft]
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
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-lg bg-red-50 text-error border border-red-200 font-label-sm text-label-sm">
              EXTREME HARD
            </span>
            <div>
              <h1 className="font-headline-sm text-headline-sm text-[#0F172A]">
                Sector 9X • 21×21 Fog Labyrinth
              </h1>
              <p className="font-body-sm text-body-sm text-[#475569]">{statusMessage}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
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
          {/* Left 8 Columns: Interactive 21x21 Fog-of-War Maze */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col items-center gap-5">
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3 font-label-sm text-label-sm">
                <span className="inline-flex items-center gap-1.5 text-primary">
                  <PlayerMarker type="player" size="sm" pulse={false} /> You
                </span>
                <span className="inline-flex items-center gap-1.5 text-secondary">
                  <PlayerMarker type="bot" size="sm" pulse={false} /> A* Hunter Bot
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 text-[#475569] border border-slate-200">
                  FOG OF WAR: 3-CELL RADIUS
                </span>
              </div>
              <span className="font-label-md text-label-md text-[#475569]">
                WASD / Arrow Keys
              </span>
            </div>

            {/* 21x21 Maze Grid */}
            <div
              className="w-full max-w-[560px] aspect-square bg-slate-900 border-2 border-slate-300 rounded-xl p-2 grid gap-0.5 shadow-inner"
              style={{ gridTemplateColumns: `repeat(${MAZE_SIZE}, minmax(0, 1fr))` }}
            >
              {mazeGrid.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  const isPlayer = playerPos.r === rIdx && playerPos.c === cIdx;
                  const isBot = botPos.r === rIdx && botPos.c === cIdx;
                  const isExit = cell === 2;
                  const isWall = cell === 1;

                  // Fog of War: visible within 3 cells of player, or the exit beacon
                  const dist = Math.max(
                    Math.abs(rIdx - playerPos.r),
                    Math.abs(cIdx - playerPos.c)
                  );
                  const isVisible = dist <= 3;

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
                        <span className="font-label-sm text-[7px] sm:text-[8px] font-bold text-primary">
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

          {/* Right 4 Columns: Local Radar Minimap & Live Telemetry */}
          <aside className="lg:col-span-4 flex flex-col gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                  Local Radar (Fog)
                </h2>
                <span className="font-label-sm text-label-sm text-error">JAMMED</span>
              </div>
              <div
                className="w-full aspect-square max-w-[220px] mx-auto bg-slate-900 border border-slate-200 rounded-xl p-1.5 grid gap-px"
                style={{ gridTemplateColumns: `repeat(${MAZE_SIZE}, minmax(0, 1fr))` }}
              >
                {mazeGrid.map((row, rIdx) =>
                  row.map((cell, cIdx) => {
                    const isPlayer = playerPos.r === rIdx && playerPos.c === cIdx;
                    const dist = Math.max(
                      Math.abs(rIdx - playerPos.r),
                      Math.abs(cIdx - playerPos.c)
                    );
                    const isVisible = dist <= 3;

                    return (
                      <div
                        key={`mini-${rIdx}-${cIdx}`}
                        className={`rounded-[1px] ${
                          isPlayer
                            ? 'bg-primary'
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

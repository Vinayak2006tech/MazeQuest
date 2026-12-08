import React, { useEffect, useRef, useState } from 'react';
import Button from './Button';

/**
 * DemoModal
 * ---------
 * Interactive 60 FPS HTML5 Canvas "How to Play" video walkthrough modal.
 * Opened by clicking "Watch Demo" on DashboardPage or LandingPage.
 * Features Play/Pause, Restart, a live progress bar, and 4 tutorial chapters:
 *   1. Move with WASD / Arrow Keys
 *   2. Navigate Fog of War (3-cell vision)
 *   3. Outrun the A* Hunter Bot
 *   4. Reach the EXIT first within 60s to earn +120 XP
 */
const TOTAL_DURATION = 16; // seconds

// Compact 11x11 demo maze (1 = wall, 0 = path, 2 = exit)
const DEMO_MAZE = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// Predefined player path from (1,1) to EXIT (9,9)
const PLAYER_PATH = [
  [1, 1], [1, 2], [1, 3], [2, 3], [3, 3],
  [3, 4], [3, 5], [3, 6], [3, 7], [4, 7],
  [5, 7], [5, 8], [5, 9], [6, 9], [7, 9],
  [8, 9], [9, 9],
];

// Predefined A* Bot path from (1,9) racing to (9,9) (slightly behind player)
const BOT_PATH = [
  [1, 9], [1, 8], [1, 7], [1, 6], [1, 5],
  [2, 5], [3, 5], [3, 6], [3, 7], [4, 7],
  [5, 7], [5, 8], [5, 9], [6, 9], [7, 9],
];

export default function DemoModal({ isOpen, onClose }) {
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const isPlayingRef = useRef(true);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (!isOpen) return undefined;
    elapsedRef.current = 0;
    setElapsed(0);
    setIsPlaying(true);

    let animId;
    let lastTime = performance.now();

    const drawFrame = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (isPlayingRef.current) {
        elapsedRef.current += dt;
        if (elapsedRef.current >= TOTAL_DURATION) {
          elapsedRef.current = 0; // Loop demo smoothly
        }
        setElapsed(elapsedRef.current);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const t = elapsedRef.current;

        // Clear background
        ctx.fillStyle = '#070B14';
        ctx.fillRect(0, 0, w, h);

        // Determine current tutorial chapter
        let stepBadge = 'STEP 1 OF 4';
        let caption = 'Use WASD or Arrow Keys to navigate corridors';
        if (t >= 4 && t < 8) {
          stepBadge = 'STEP 2 OF 4';
          caption = 'Fog of War: You can only see 3 cells around you!';
        } else if (t >= 8 && t < 12.5) {
          stepBadge = 'STEP 3 OF 4';
          caption = 'Outrun the Purple A* AI Bot racing for the exit!';
        } else if (t >= 12.5) {
          stepBadge = 'STEP 4 OF 4';
          caption = 'Reach EXIT first within 60s to win +120 XP!';
        }

        // Compute interpolated player & bot positions
        const moveProgress = Math.min(1, t / 13.5);
        const pFloat = moveProgress * (PLAYER_PATH.length - 1);
        const pIdx = Math.floor(pFloat);
        const pFrac = pFloat - pIdx;
        const pCurr = PLAYER_PATH[pIdx];
        const pNext = PLAYER_PATH[Math.min(pIdx + 1, PLAYER_PATH.length - 1)];
        const pr = pCurr[0] + (pNext[0] - pCurr[0]) * pFrac;
        const pc = pCurr[1] + (pNext[1] - pCurr[1]) * pFrac;

        const bFloat = Math.min(1, t / 14.5) * (BOT_PATH.length - 1);
        const bIdx = Math.floor(bFloat);
        const bFrac = bFloat - bIdx;
        const bCurr = BOT_PATH[bIdx];
        const bNext = BOT_PATH[Math.min(bIdx + 1, BOT_PATH.length - 1)];
        const br = bCurr[0] + (bNext[0] - bCurr[0]) * bFrac;
        const bc = bCurr[1] + (bNext[1] - bCurr[1]) * bFrac;

        // Draw centered maze grid
        const gridSize = 11;
        const cell = 28;
        const mazePx = gridSize * cell;
        const startX = 36;
        const startY = (h - mazePx) / 2;

        const fogActive = t >= 4;

        for (let r = 0; r < gridSize; r++) {
          for (let c = 0; c < gridSize; c++) {
            const x = startX + c * cell;
            const y = startY + r * cell;
            const val = DEMO_MAZE[r][c];
            const dist = Math.max(Math.abs(r - pr), Math.abs(c - pc));
            const visible = !fogActive || dist <= 2.6 || val === 2;

            if (!visible) {
              ctx.fillStyle = '#0F172A';
              ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
              continue;
            }

            if (val === 1) {
              ctx.fillStyle = '#1E293B';
              ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
              ctx.fillStyle = '#10B981';
              ctx.fillRect(x + 2, y + 2, cell - 4, 2);
            } else if (val === 2) {
              ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
              ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
              ctx.strokeStyle = '#39FF8B';
              ctx.lineWidth = 2;
              ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
              ctx.fillStyle = '#39FF8B';
              ctx.font = 'bold 8px Inter, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('EXIT', x + cell / 2, y + cell / 2 + 3);
            } else {
              ctx.fillStyle = '#F8FAFC';
              ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
            }
          }
        }

        // Draw AI Bot (purple glowing orb)
        const bx = startX + bc * cell + cell / 2;
        const by = startY + br * cell + cell / 2;
        const botDist = Math.max(Math.abs(br - pr), Math.abs(bc - pc));
        if (!fogActive || botDist <= 2.6) {
          ctx.beginPath();
          ctx.arc(bx, by, 8, 0, Math.PI * 2);
          ctx.fillStyle = '#8B5CF6';
          ctx.fill();
          ctx.strokeStyle = '#DDD6FE';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Draw Player (neon green glowing orb)
        const px = startX + pc * cell + cell / 2;
        const py = startY + pr * cell + cell / 2;
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#10B981';
        ctx.fill();
        ctx.strokeStyle = '#6EE7B7';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Right-side HUD & Controls Explanation
        const panelX = startX + mazePx + 28;
        const panelW = w - panelX - 28;

        // Step pill
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.fillRect(panelX, 46, 110, 24);
        ctx.fillStyle = '#39FF8B';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(stepBadge, panelX + 10, 62);

        // Main tutorial caption
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 18px Orbitron, sans-serif';
        const words = caption.split(' ');
        let line = '';
        let lineY = 98;
        words.forEach((word) => {
          const testLine = line + word + ' ';
          if (ctx.measureText(testLine).width > panelW) {
            ctx.fillText(line, panelX, lineY);
            line = word + ' ';
            lineY += 26;
          } else {
            line = testLine;
          }
        });
        ctx.fillText(line, panelX, lineY);

        // Animated WASD Keycap diagram
        const keyY = 185;
        const activeKey = Math.floor(t * 2) % 4; // Highlight keys cyclically
        const keys = [
          { label: 'W', x: panelX + 42, y: keyY, idx: 0 },
          { label: 'A', x: panelX, y: keyY + 42, idx: 1 },
          { label: 'S', x: panelX + 42, y: keyY + 42, idx: 2 },
          { label: 'D', x: panelX + 84, y: keyY + 42, idx: 3 },
        ];
        keys.forEach((k) => {
          const lit = t < 5 && activeKey === k.idx;
          ctx.fillStyle = lit ? '#10B981' : '#1E293B';
          ctx.fillRect(k.x, k.y, 36, 36);
          ctx.strokeStyle = lit ? '#39FF8B' : '#475569';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(k.x, k.y, 36, 36);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 14px Orbitron, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(k.label, k.x + 18, k.y + 23);
        });

        // Legend
        ctx.textAlign = 'left';
        ctx.font = '12px Inter, sans-serif';
        ctx.fillStyle = '#39FF8B';
        ctx.fillText('● Green Orb = You', panelX + 140, keyY + 22);
        ctx.fillStyle = '#A78BFA';
        ctx.fillText('● Purple Orb = A* Bot', panelX + 140, keyY + 46);
        ctx.fillStyle = '#FACC15';
        ctx.fillText('■ EXIT = Goal (60s)', panelX + 140, keyY + 70);

        // Victory overlay on final chapter
        if (t >= 13.2) {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
          ctx.fillRect(panelX, 290, panelW, 48);
          ctx.strokeStyle = '#39FF8B';
          ctx.strokeRect(panelX, 290, panelW, 48);
          ctx.fillStyle = '#39FF8B';
          ctx.font = 'bold 15px Orbitron, sans-serif';
          ctx.fillText('YOU ESCAPED!  +120 XP', panelX + 16, 320);
        }
      }

      animId = requestAnimationFrame(drawFrame);
    };

    animId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(animId);
  }, [isOpen]);

  if (!isOpen) return null;

  const progressPct = Math.min(100, (elapsed / TOTAL_DURATION) * 100);
  const formatTime = (s) => `00:${String(Math.floor(s)).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary">play_circle</span>
            <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
              How to Play MazeQuest
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close demo"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Video Canvas */}
        <div className="bg-[#070B14] relative">
          <canvas
            ref={canvasRef}
            width={720}
            height={380}
            className="w-full h-auto block"
          />

          {/* Video Player Controls Bar */}
          <div className="bg-slate-900/95 px-4 py-3 flex items-center gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="text-white hover:text-primary-container transition-colors flex items-center"
              aria-label={isPlaying ? 'Pause demo' : 'Play demo'}
            >
              <span className="material-symbols-outlined">
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                elapsedRef.current = 0;
                setElapsed(0);
                setIsPlaying(true);
              }}
              className="text-slate-300 hover:text-white transition-colors flex items-center"
              aria-label="Restart demo"
            >
              <span className="material-symbols-outlined text-[20px]">replay</span>
            </button>

            {/* Scrubber */}
            <div
              className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden cursor-pointer"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                elapsedRef.current = ratio * TOTAL_DURATION;
                setElapsed(elapsedRef.current);
              }}
            >
              <div
                className="h-full bg-primary-container transition-all duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <span className="font-label-sm text-label-sm text-slate-300 tabular-nums">
              {formatTime(elapsed)} / {formatTime(TOTAL_DURATION)}
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <p className="font-body-sm text-body-sm text-[#475569]">
            Tip: Use <strong className="text-[#0F172A]">WASD</strong> or{' '}
            <strong className="text-[#0F172A]">Arrow Keys</strong> on desktop, or the D-Pad on mobile.
          </p>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              to="/lobby"
              variant="primary"
              size="sm"
              icon="play_arrow"
              iconPosition="left"
              onClick={onClose}
            >
              Play
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { blip, decodeFlag, unlock } from "@/lib/fx";

const W = 300;
const H = 460;
const LANES = 3;
const LANE_W = W / LANES;
const CAR_Y = H - 92;
const FLAG_AT = 15;
const BEST_KEY = "fx-pothole-best";

type Hole = { lane: number; y: number; r: number; seed: number; passed: boolean };
type Phase = "ready" | "run" | "over";

function readBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function css(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#3dffb0";
}

export function PotholeRun({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const game = useRef({ lane: 1, x: LANE_W * 1.5, holes: [] as Hole[], speed: 3.2, dash: 0, spawn: 0, score: 0, phase: "ready" as Phase });

  const start = () => {
    const g = game.current;
    g.holes = [];
    g.speed = 3.2;
    g.spawn = 0;
    g.score = 0;
    g.lane = 1;
    g.phase = "run";
    setScore(0);
    setPhase("run");
  };

  const steer = (d: -1 | 1) => {
    const g = game.current;
    if (g.phase !== "run") return;
    g.lane = Math.max(0, Math.min(LANES - 1, g.lane + d));
  };

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => setBest(readBest()), 0);
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "escape") return onClose();
      if (k === "arrowleft" || k === "a") {
        e.preventDefault();
        steer(-1);
      }
      if (k === "arrowright" || k === "d") {
        e.preventDefault();
        steer(1);
      }
      if ((k === " " || k === "enter") && game.current.phase !== "run") {
        e.preventDefault();
        start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    c.scale(dpr, dpr);
    const mint = css("--mint");
    const amber = css("--amber");
    const line = css("--line");
    const g = game.current;
    let raf = 0;
    let last = performance.now();

    const drawHole = (h: Hole) => {
      const cx = LANE_W * (h.lane + 0.5);
      c.save();
      c.translate(cx, h.y);
      c.beginPath();
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const wob = 1 + 0.18 * Math.sin(a * 3 + h.seed);
        c.lineTo(Math.cos(a) * h.r * wob, Math.sin(a) * h.r * 0.62 * wob);
      }
      c.closePath();
      c.fillStyle = "#000";
      c.fill();
      c.strokeStyle = amber;
      c.lineWidth = 1.5;
      c.stroke();
      c.restore();
    };

    const drawCar = () => {
      const x = g.x;
      c.save();
      c.translate(x, CAR_Y);
      c.shadowColor = mint;
      c.shadowBlur = 14;
      c.fillStyle = mint;
      c.fillRect(-17, 0, 34, 58);
      c.shadowBlur = 0;
      c.fillStyle = "#05070a";
      c.fillRect(-12, 10, 24, 12);
      c.fillRect(-12, 40, 24, 8);
      c.fillStyle = amber;
      c.fillRect(-15, 0, 7, 3);
      c.fillRect(8, 0, 7, 3);
      c.restore();
    };

    const frame = (now: number) => {
      const dt = Math.min(2.5, (now - last) / 16.67);
      last = now;

      if (g.phase === "run") {
        g.speed += 0.0016 * dt;
        g.dash = (g.dash + g.speed * dt) % 40;
        g.spawn -= g.speed * dt;
        if (g.spawn <= 0) {
          const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
          const n = Math.random() < Math.min(0.45, g.score / 60) ? 2 : 1;
          for (let i = 0; i < n; i++) {
            g.holes.push({ lane: lanes[i], y: -30, r: 16 + Math.random() * 8, seed: Math.random() * 6, passed: false });
          }
          g.spawn = 150 + Math.random() * 90 - Math.min(70, g.score * 2);
        }
        for (const h of g.holes) {
          h.y += g.speed * dt;
          const cx = LANE_W * (h.lane + 0.5);
          const hitX = Math.abs(cx - g.x) < 17 + h.r * 0.7;
          const hitY = h.y + h.r * 0.5 > CAR_Y + 6 && h.y - h.r * 0.5 < CAR_Y + 54;
          if (hitX && hitY) {
            g.phase = "over";
            blip("hit");
            const b = Math.max(readBest(), g.score);
            try {
              window.localStorage.setItem(BEST_KEY, String(b));
            } catch {
              // storage blocked: best score not kept
            }
            setBest(b);
            setPhase("over");
          }
          if (!h.passed && h.y > CAR_Y + 60) {
            h.passed = true;
            g.score += 1;
            blip("point");
            setScore(g.score);
            if (g.score === FLAG_AT) unlock("driver");
          }
        }
        g.holes = g.holes.filter((h) => h.y < H + 40);
      }
      g.x += (LANE_W * (g.lane + 0.5) - g.x) * Math.min(1, 0.28 * dt);

      c.fillStyle = "#0a1013";
      c.fillRect(0, 0, W, H);
      c.strokeStyle = line;
      c.lineWidth = 2;
      c.strokeRect(1, -2, W - 2, H + 4);
      c.strokeStyle = "rgba(215,224,220,0.25)";
      c.setLineDash([20, 20]);
      c.lineDashOffset = -g.dash;
      for (let i = 1; i < LANES; i++) {
        c.beginPath();
        c.moveTo(LANE_W * i, 0);
        c.lineTo(LANE_W * i, H);
        c.stroke();
      }
      c.setLineDash([]);
      g.holes.forEach(drawHole);
      drawCar();

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const flag = phase === "over" && score >= FLAG_AT;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/80 px-4 py-[6vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-title"
    >
      <div className="w-full max-w-sm border border-mint/50 bg-surface font-mono" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-4 py-3 text-sm">
          <p id="game-title">
            <span className="text-mint">pothole_run</span>
            <span className="ml-3 text-xs text-muted">
              score {score} · best {best}
            </span>
          </p>
          <button type="button" onClick={onClose} aria-label="Close game" className="px-1 text-xs text-muted hover:text-mint">
            esc ✕
          </button>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            className="block aspect-[300/460] w-full touch-none select-none"
            aria-label="Road with potholes. Use left and right to switch lanes."
            onPointerDown={(e) => {
              if (game.current.phase !== "run") return start();
              const r = e.currentTarget.getBoundingClientRect();
              steer(e.clientX - r.left < r.width / 2 ? -1 : 1);
            }}
          />
          {phase !== "run" && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/55 p-6 text-center">
              <div>
                {phase === "ready" ? (
                  <>
                    <p className="text-lg font-bold text-mint">keep the road clean</p>
                    <p className="mt-2 text-xs text-ink/80">dodge the potholes. ← → or tap a side.</p>
                    <p className="mt-4 text-xs text-amber">space or tap to start</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-bold text-amber">pothole detected.</p>
                    <p className="mt-1 text-sm text-ink">
                      {score} dodged{score >= best && score > 0 ? " · new best" : ""}
                    </p>
                    {flag ? (
                      <p className="mt-3 border border-mint px-2 py-1 text-xs text-mint">{decodeFlag(2)}</p>
                    ) : (
                      <p className="mt-3 text-xs text-muted">reach {FLAG_AT} for something hidden</p>
                    )}
                    <p className="mt-4 text-xs text-amber">space or tap to drive again</p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

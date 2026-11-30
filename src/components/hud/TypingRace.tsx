"use client";

import { useEffect, useRef, useState } from "react";
import { unlock } from "@/lib/fx";

const TARGET = 75;
const MAX = 140;

const lines = [
  "the model is one part, the data and the people are the rest",
  "a pothole you can see is a pothole you can fix",
  "ship it first, then make it better every single day",
  "phones that stay cool write better data on long drives",
  "good engineers read the error message before they google it",
];

function Gauge({ wpm }: { wpm: number }) {
  const angle = (v: number) => -120 + (Math.min(v, MAX) / MAX) * 240;
  const polar = (deg: number, r: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [60 + r * Math.cos(a), 62 + r * Math.sin(a)];
  };
  const ticks = Array.from({ length: 8 }, (_, i) => i * 20);
  const [mx, my] = polar(angle(TARGET), 46);
  const [nx, ny] = polar(angle(wpm), 40);
  return (
    <svg viewBox="0 0 120 92" className="w-40 sm:w-48" aria-hidden>
      <path d="M 18.4 86 A 48 48 0 1 1 101.6 86" fill="none" stroke="var(--line)" strokeWidth="6" />
      {ticks.map((t) => {
        const [x1, y1] = polar(angle(t), 41);
        const [x2, y2] = polar(angle(t), 36);
        const [tx, ty] = polar(angle(t), 29);
        return (
          <g key={t}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--muted)" strokeWidth="1" />
            <text x={tx} y={ty + 2} fontSize="6" textAnchor="middle" fill="var(--muted)">
              {t}
            </text>
          </g>
        );
      })}
      <circle cx={mx} cy={my} r="3" fill="var(--amber)" />
      <line
        x1="60"
        y1="62"
        x2={nx}
        y2={ny}
        stroke="var(--mint)"
        strokeWidth="2.5"
        strokeLinecap="round"
        style={{ transition: "all 0.25s ease-out" }}
      />
      <circle cx="60" cy="62" r="4" fill="var(--mint)" />
      <text x="60" y="84" fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--ink)">
        {Math.round(wpm)}
      </text>
    </svg>
  );
}

export function TypingRace({ onClose }: { onClose: () => void }) {
  const [round, setRound] = useState(0);
  const [typed, setTyped] = useState("");
  const [start, setStart] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [end, setEnd] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const text = lines[round % lines.length];

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [round]);

  useEffect(() => {
    if (start === null || end !== null) return;
    const id = window.setInterval(() => setNow(performance.now()), 100);
    return () => window.clearInterval(id);
  }, [start, end]);

  let correct = 0;
  while (correct < typed.length && typed[correct] === text[correct]) correct++;
  const stop = end ?? now;
  const minutes = start !== null ? Math.max(stop - start, 1) / 60000 : 0;
  const wpm = start !== null && minutes > 0.002 ? correct / 5 / minutes : 0;
  const mine = correct / text.length;
  const devChars = start !== null ? ((stop - start) / 60000) * TARGET * 5 : 0;
  const dev = Math.min(1, devChars / text.length);
  const finished = end !== null;
  const won = finished && wpm >= TARGET;

  useEffect(() => {
    if (won) unlock("speed");
  }, [won]);

  const onChange = (v: string) => {
    if (finished) return;
    const t = performance.now();
    if (start === null && v.length > 0) {
      setStart(t);
      setNow(t);
    }
    setTyped(v);
    if (v === text) {
      setEnd(t);
      setNow(t);
    }
  };

  const again = () => {
    setRound((r) => r + 1);
    setTyped("");
    setStart(null);
    setEnd(null);
    setNow(0);
  };

  const lane = (p: number, who: string, tone: string) => (
    <div className="relative h-7 border-b border-dashed border-line">
      <span className="absolute left-0 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted">{who}</span>
      <div className="absolute inset-y-0 left-16 right-6">
        <span
          className={`absolute top-1/2 -translate-y-1/2 font-mono text-sm ${tone}`}
          style={{ left: `${p * 100}%`, transition: "left 0.15s linear" }}
        >
          ▶
        </span>
      </div>
      <span className="absolute right-0 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted">fin</span>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/75 px-4 pt-[10vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="race-title"
    >
      <div
        className="w-full max-w-xl border border-mint/50 bg-surface shadow-[0_0_60px_-12px_rgba(61,255,176,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-sm">
          <p id="race-title">
            <span className="text-mint">$ race</span>
            <span className="ml-3 text-xs text-muted">beat {TARGET} WPM</span>
          </p>
          <button type="button" onClick={onClose} aria-label="Close" className="px-1 text-xs text-muted hover:text-mint">
            esc ✕
          </button>
        </div>

        <div className="grid items-center gap-4 p-4 sm:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center">
            <Gauge wpm={wpm} />
            <p className="font-mono text-[10px] text-muted">
              WPM · <span className="text-amber">●</span> dev&apos;s {TARGET}
            </p>
          </div>
          <div className="space-y-1">
            {lane(mine, "you", "text-mint")}
            {lane(dev, "devyansh", "text-amber")}
          </div>
        </div>

        <div className="space-y-3 px-4 pb-4">
          <p className="border border-line bg-bg/60 p-3 font-mono text-[15px] leading-relaxed">
            <span className="text-mint">{text.slice(0, correct)}</span>
            <span className="bg-amber/30 text-amber">{text.slice(correct, typed.length)}</span>
            <span className="text-muted">{text.slice(Math.max(correct, typed.length))}</span>
          </p>
          <input
            ref={inputRef}
            value={typed}
            onChange={(e) => onChange(e.target.value)}
            onPaste={(e) => e.preventDefault()}
            disabled={finished}
            aria-label="Type the sentence above"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="start typing to start the clock"
            className="min-h-11 w-full border border-line bg-surface-2 px-3 font-mono text-base text-ink placeholder:text-muted focus-visible:border-mint disabled:opacity-60"
          />
          {finished && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 font-mono text-sm">
              <p className={won ? "text-mint" : "text-amber"}>
                {won
                  ? `${Math.round(wpm)} WPM. you beat me. respect.`
                  : `${Math.round(wpm)} WPM. I win this one. run it back?`}
              </p>
              <button
                type="button"
                autoFocus
                onClick={again}
                className="min-h-10 border border-mint px-4 text-xs font-semibold text-mint hover:bg-mint hover:text-bg"
              >
                race again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

const lines = [
  "DEV-BIOS v2027.1  (c) devyansh agarwal",
  "cpu: curiosity @ 75 wpm ............ ok",
  "mem: 7 projects, 1 paper ........... ok",
  "mounting /home/devyansh ............ ok",
  "loading coffee.ko .................. ok",
  "starting portfolio.service ......... ok",
];

export function BootScreen({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setN((v) => v + 1), 190);
    const skip = () => onDone();
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [onDone]);

  const shown = Math.min(lines.length, n);
  const pct = Math.min(100, Math.round((n / (lines.length + 1)) * 100));

  useEffect(() => {
    if (n === lines.length + 2) {
      const t = window.setTimeout(() => setLeaving(true), 0);
      return () => window.clearTimeout(t);
    }
    if (n > lines.length + 4) onDone();
  }, [n, onDone]);

  return (
    <div
      role="status"
      aria-label="Loading portfolio"
      className={`boot fixed inset-0 z-[110] flex flex-col justify-center bg-black px-6 font-mono text-[12px] leading-relaxed sm:px-12 sm:text-[13px] ${leaving ? "boot-out" : ""}`}
    >
      <div className="mx-auto w-full max-w-xl">
        {lines.slice(0, shown).map((l, i) => (
          <p key={l} className={i === 0 ? "mb-2 text-mint" : "text-ink/80"}>
            {l.endsWith("ok") ? (
              <>
                {l.slice(0, -2)}
                <span className="text-mint">ok</span>
              </>
            ) : (
              l
            )}
          </p>
        ))}
        <div className="mt-5 h-1.5 w-full border border-line">
          <div className="h-full bg-mint transition-[width] duration-200" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-[11px] text-muted">
          {pct < 100 ? `booting ${pct}%` : "ready."} · press any key to skip
        </p>
      </div>
    </div>
  );
}

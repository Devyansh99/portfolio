"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { markTourSeen } from "@/lib/ui";

type Step = { target?: string; title: string; body: string };

const allSteps: Step[] = [
  {
    title: "welcome, visitor",
    body: "This site works like a small computer. Here is a 30 second tour. Arrow keys work too.",
  },
  {
    target: '[data-tour="tabs"]',
    title: "six tabs",
    body: "Experience, skills, projects, research and me. Click one, or press 1 to 6.",
  },
  {
    target: '[data-tour="shell"]',
    title: "a shell you can type in",
    body: "Try 'help', 'cd creations' or 'make resume'. Press / from anywhere to jump here.",
  },
  {
    target: '[data-tour="profile"]',
    title: "the quick card",
    body: "Who I am, what I'm doing now, and a one-click email copy.",
  },
  {
    target: '[data-tour="recruiter"]',
    title: "in a hurry?",
    body: "Recruiter mode puts everything on one clean page, with the resume a click away.",
  },
  {
    title: "one more thing",
    body: "Ctrl+K opens a command palette. There are a few hidden things too. Have fun.",
  },
];

type Box = { top: number; left: number; width: number; height: number };

function visible(sel?: string) {
  if (!sel) return true;
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

export function Tour({ onClose }: { onClose: () => void }) {
  const steps = useMemo(() => allSteps.filter((s) => visible(s.target)), []);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const step = steps[i];
  const last = i === steps.length - 1;

  const done = useCallback(() => {
    markTourSeen();
    onClose();
  }, [onClose]);

  const measure = useCallback(() => {
    const el = step?.target ? document.querySelector<HTMLElement>(step.target) : null;
    if (!el) {
      setBox(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    setBox({ top: r.top - pad, left: r.left - pad, width: r.width + pad * 2, height: r.height + pad * 2 });
  }, [step]);

  useLayoutEffect(() => {
    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") done();
      if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        if (last) done();
        else setI((n) => n + 1);
      }
      if (e.key === "ArrowLeft") setI((n) => Math.max(0, n - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, last]);

  if (!step) return null;

  const vw = typeof window === "undefined" ? 1024 : window.innerWidth;
  const vh = typeof window === "undefined" ? 768 : window.innerHeight;
  const cardW = Math.min(340, vw - 32);
  let card: CSSProperties;
  if (!box) {
    card = { top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: cardW };
  } else {
    const cardH = 190;
    const gap = 12;
    const clampX = (x: number) => Math.min(Math.max(16, x), vw - cardW - 16);
    const clampY = (y: number) => Math.min(Math.max(16, y), vh - cardH - 16);
    const right = box.left + box.width + gap;
    if (box.top + box.height + gap + cardH < vh) {
      card = { top: box.top + box.height + gap, left: clampX(box.left), width: cardW };
    } else if (box.top - gap - cardH > 0) {
      card = { top: box.top - gap - cardH, left: clampX(box.left), width: cardW };
    } else if (right + cardW < vw - 16) {
      card = { top: clampY(box.top + 24), left: right, width: cardW };
    } else if (box.left - gap - cardW > 16) {
      card = { top: clampY(box.top + 24), left: box.left - gap - cardW, width: cardW };
    } else {
      card = { top: clampY(vh - cardH - 24), left: clampX((vw - cardW) / 2), width: cardW };
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="tour-title" className="fixed inset-0 z-[95]">
      <div
        aria-hidden
        className="tour-spot pointer-events-none fixed border border-mint"
        style={
          box
            ? { top: box.top, left: box.left, width: box.width, height: box.height }
            : { top: "50%", left: "50%", width: 0, height: 0, borderWidth: 0 }
        }
      />
      <div className="fixed inset-0" onClick={done} />
      <div
        className="tour-card fixed border border-mint/60 bg-surface p-4 font-mono shadow-[0_0_50px_-10px_rgba(61,255,176,0.45)]"
        style={card}
        key={i}
      >
        <p className="text-[11px] text-muted">
          tour {i + 1}/{steps.length}
        </p>
        <h2 id="tour-title" className="mt-1 text-sm font-semibold text-mint">
          {"> "}
          {step.title}
        </h2>
        <p className="mt-2 font-sans text-[14px] leading-relaxed text-ink/90">{step.body}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button type="button" onClick={done} className="text-xs text-muted hover:text-mint">
            skip
          </button>
          <div className="flex gap-2">
            {i > 0 && (
              <button
                type="button"
                onClick={() => setI((n) => n - 1)}
                className="min-h-9 border border-line px-3 text-xs text-ink hover:border-mint hover:text-mint"
              >
                ←
              </button>
            )}
            <button
              type="button"
              autoFocus
              onClick={() => (last ? done() : setI((n) => n + 1))}
              className="min-h-9 border border-mint bg-mint px-3 text-xs font-semibold text-bg hover:bg-transparent hover:text-mint"
            >
              {last ? "start exploring" : "next →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

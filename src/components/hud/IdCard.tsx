"use client";

import { useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { idCard } from "@/data/personal";
import { profile } from "@/data/profile";
import { ParticlePortrait } from "./ParticlePortrait";

export function IdCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [burst, setBurst] = useState(0);

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width;
    const v = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - v) * 14}deg`);
    el.style.setProperty("--ry", `${(u - 0.5) * 18}deg`);
    el.style.setProperty("--mx", `${u * 100}%`);
    el.style.setProperty("--my", `${v * 100}%`);
  };

  const reset = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="holo-stage mx-auto w-full max-w-[17rem]">
      <div
        ref={cardRef}
        onPointerMove={tilt}
        onPointerLeave={reset}
        className="holo-card relative aspect-[5/7] w-full"
        style={{ "--flip": flipped ? "180deg" : "0deg" } as CSSProperties}
      >
        <div className="holo-face absolute inset-0 overflow-hidden border border-mint/60 bg-surface">
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-bg/80 px-3 py-1.5 font-mono text-[10px] tracking-widest text-mint">
            <span>PLAKSHA // ID</span>
            <span className="text-amber">{idCard.callsign}</span>
          </div>
          <div className="absolute inset-x-0 bottom-[4.5rem] top-7">
            <ParticlePortrait src={idCard.photo} alt={`Portrait of ${profile.name}`} burst={burst} />
          </div>
          <div className="absolute inset-x-0 bottom-0 z-10 border-t border-mint/40 bg-bg/90 px-3 py-2">
            <p className="text-sm font-bold uppercase tracking-wide text-ink">{profile.name}</p>
            <p className="font-mono text-[11px] text-mint">{profile.occupation}</p>
            <p className="mt-0.5 font-mono text-[10px] text-muted">hover the photo · click ⟲ to flip</p>
          </div>
          <div aria-hidden className="holo-foil pointer-events-none absolute inset-0 z-20" />
        </div>

        <div className="holo-face holo-back absolute inset-0 overflow-hidden border border-amber/60 bg-surface p-4">
          <p className="font-mono text-[10px] tracking-widest text-amber">CHARACTER SHEET</p>
          <dl className="mt-4 space-y-3 font-mono">
            {idCard.stats.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[10px] uppercase tracking-widest text-muted">{k}</dt>
                <dd className="text-sm text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="absolute inset-x-4 bottom-4">
            <p className="text-[10px] uppercase tracking-widest text-muted">typing speed</p>
            <div className="mt-1 h-1.5 bg-line">
              <div className="h-full bg-amber" style={{ width: "75%" }} />
            </div>
            <p className="mt-1 text-right font-mono text-[10px] text-muted">75 / 100 wpm</p>
          </div>
          <div aria-hidden className="holo-foil pointer-events-none absolute inset-0" />
        </div>
      </div>

      <div className="mt-3 flex justify-center gap-2 font-mono text-xs">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-pressed={flipped}
          className="min-h-9 border border-line px-3 text-ink hover:border-mint hover:text-mint"
        >
          ⟲ {flipped ? "front" : "flip card"}
        </button>
        {!flipped && (
          <button
            type="button"
            onClick={() => setBurst((b) => b + 1)}
            className="min-h-9 border border-line px-3 text-ink hover:border-amber hover:text-amber"
          >
            ✦ scatter
          </button>
        )}
      </div>
    </div>
  );
}

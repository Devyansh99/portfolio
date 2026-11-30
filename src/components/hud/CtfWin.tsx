"use client";

import { useEffect } from "react";
import { focusContact } from "@/lib/contact";
import { decodeFlag, flagCount } from "@/lib/fx";
import { prefillContact } from "@/lib/ui";
import { Decrypt } from "./Decrypt";

const claim =
  "Hi Devyansh, I found all three flags on your portfolio. Here's who I am and why I'm reaching out:";

export function CtfWin({ onClose, onGoAbout }: { onClose: () => void; onGoAbout: () => void }) {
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

  const send = () => {
    onClose();
    onGoAbout();
    window.setTimeout(() => prefillContact(claim), 60);
    focusContact();
  };

  return (
    <div
      className="fixed inset-0 z-[95] grid place-items-center bg-black/85 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ctf-title"
      onClick={onClose}
    >
      <div
        className="ctf-in relative w-full max-w-lg border border-mint bg-surface p-6 font-mono shadow-[0_0_80px_-16px_var(--mint)]"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-[10px] uppercase tracking-[0.3em] text-amber">clearance level: root</p>
        <h2 id="ctf-title" className="mt-2 text-3xl font-bold text-mint">
          <Decrypt text="ACCESS GRANTED" duration={900} />
        </h2>
        <ul className="mt-4 space-y-1 text-sm">
          {Array.from({ length: flagCount }, (_, i) => (
            <li key={i} className="text-mint/90">
              [x] {decodeFlag(i)}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[15px] leading-relaxed text-ink/90">
          You found all three. Most people never open the source or run{" "}
          <span className="text-mint">ls -a</span>, and you did both and then cleared the road. That curiosity is the
          thing I look for in the people I want to build with.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink/90">
          Send me a note and mention the flags, so I know you made it all the way here.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            autoFocus
            onClick={send}
            className="min-h-11 border border-mint bg-mint/10 px-4 text-sm font-bold text-mint hover:bg-mint hover:text-bg"
          >
            claim: write to me
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 border border-line px-4 text-sm text-muted hover:border-amber hover:text-amber"
          >
            esc
          </button>
        </div>
      </div>
    </div>
  );
}

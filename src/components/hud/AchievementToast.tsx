"use client";

import { useEffect, useState } from "react";
import { achievementList, getUnlocked, onUnlock, type AchievementId } from "@/lib/fx";

export function AchievementToast() {
  const [queue, setQueue] = useState<AchievementId[]>([]);
  const current = queue[0];

  useEffect(() => onUnlock((id) => setQueue((q) => [...q, id])), []);

  useEffect(() => {
    if (!current) return;
    const t = window.setTimeout(() => setQueue((q) => q.slice(1)), 3400);
    return () => window.clearTimeout(t);
  }, [current]);

  const a = achievementList.find((x) => x.id === current);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[120] sm:bottom-6 sm:right-6">
      {a && (
        <div key={a.id} className="ach-toast flex items-center gap-3 border border-amber bg-surface/95 px-4 py-3 font-mono shadow-[0_0_40px_-10px_var(--amber)]">
          <span aria-hidden className="ach-badge grid size-9 place-items-center border border-amber text-lg text-amber">
            ★
          </span>
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-amber">
              achievement unlocked · {getUnlocked().length}/{achievementList.length}
            </p>
            <p className="text-sm font-bold text-ink">{a.name}</p>
            <p className="text-xs text-muted">{a.hint}</p>
          </div>
        </div>
      )}
    </div>
  );
}

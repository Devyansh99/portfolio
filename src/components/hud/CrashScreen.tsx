"use client";

import { useEffect, useState } from "react";

const panic = [
  "[    4.20] rm: removing '/home/devyansh/projects' ... done",
  "[    4.21] rm: removing '/usr/lib/coffee' ... done",
  "[    4.22] rm: removing '/etc/motivation' ... done",
  "[    4.23] Kernel panic - not syncing: visitor deleted root",
  "[    4.23] CPU: 0 PID: 1 Comm: portfolio Tainted: G  curiosity",
  "[    4.23] Call Trace:",
  "[    4.23]  <TASK>",
  "[    4.23]  panic+0x2a/0x1f0",
  "[    4.23]  do_exit_portfolio+0x88/0xc0",
  "[    4.23]  </TASK>",
  "[    4.24] ---[ end Kernel panic ]---",
];

const boot = [
  "restoring from backup ............ ok",
  "remounting / read-only ........... ok",
  "starting portfolio.service ....... ok",
  "welcome back. maybe don't do that again.",
];

export function CrashScreen({ onDone }: { onDone: () => void }) {
  const [t, setT] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setT((v) => v + 1), 120);
    const skip = () => onDone();
    const arm = window.setTimeout(() => {
      window.addEventListener("keydown", skip);
      window.addEventListener("pointerdown", skip);
    }, 600);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(arm);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [onDone]);

  const panicShown = Math.min(panic.length, t);
  const countdown = t - panic.length;
  const bootStart = panic.length + 24;
  const booting = t >= bootStart;
  const bootShown = Math.min(boot.length, Math.floor((t - bootStart) / 4) + 1);

  useEffect(() => {
    if (booting && bootShown >= boot.length && t > bootStart + boot.length * 4 + 8) onDone();
  }, [t, booting, bootShown, bootStart, onDone]);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="System crashed. Rebooting."
      className="crash-in fixed inset-0 z-[100] overflow-hidden bg-black p-5 font-mono text-[12px] leading-relaxed sm:p-8 sm:text-[13px]"
    >
      {!booting ? (
        <>
          {panic.slice(0, panicShown).map((l, i) => (
            <p key={i} className={l.includes("panic") ? "text-[#ff5f5f]" : "text-ink/80"}>
              {l}
            </p>
          ))}
          {countdown > 0 && (
            <p className="mt-6 text-amber">
              rebooting in {Math.max(1, 3 - Math.floor(countdown / 8))}...
              <span className="cursor" />
            </p>
          )}
        </>
      ) : (
        <>
          {boot.slice(0, bootShown).map((l, i) => (
            <p key={i} className={i === boot.length - 1 ? "mt-4 text-mint" : "text-ink/80"}>
              {l}
            </p>
          ))}
        </>
      )}
      <p className="absolute bottom-4 left-5 text-[11px] text-muted sm:left-8">press any key to skip</p>
    </div>
  );
}

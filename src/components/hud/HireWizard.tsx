"use client";

import { useEffect, useRef, useState } from "react";
import { focusContact } from "@/lib/contact";
import { prefillContact } from "@/lib/ui";

const kinds = ["Internship", "Full-time role", "Freelance / project", "Just saying hi"] as const;
const timings = ["As soon as possible", "In the next 3 months", "Later, flexible"] as const;

type Kind = (typeof kinds)[number];
type Timing = (typeof timings)[number];

function draft(kind: Kind, team: string, timing: Timing | null, role: string) {
  const who = team.trim() ? ` at ${team.trim()}` : "";
  if (kind === "Just saying hi") {
    return `Hi Devyansh,\n\nCame across your portfolio${who ? ` (I'm${who})` : ""} and wanted to say hello.`;
  }
  const what =
    kind === "Internship"
      ? "an internship"
      : kind === "Full-time role"
        ? "a full-time role"
        : "a freelance project";
  const r = role.trim() ? ` (${role.trim()})` : "";
  const when = timing ? ` Timeline: ${timing.toLowerCase()}.` : "";
  return `Hi Devyansh,\n\nWe're looking at you for ${what}${r}${who}.${when}\n\nWould you be open to a quick call?`;
}

export function HireWizard({ onClose, onGoAbout }: { onClose: () => void; onGoAbout: () => void }) {
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<Kind | null>(null);
  const [team, setTeam] = useState("");
  const [role, setRole] = useState("");
  const [timing, setTiming] = useState<Timing | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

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
    boxRef.current?.querySelector<HTMLElement>("button[data-first], input")?.focus();
  }, [step]);

  const message = kind ? draft(kind, team, timing, role) : "";
  const skipDetails = kind === "Just saying hi";

  const finish = () => {
    onClose();
    onGoAbout();
    window.setTimeout(() => prefillContact(message), 60);
    focusContact();
  };

  const choice = (active: boolean) =>
    `min-h-11 border px-3 text-left font-mono text-sm transition-colors ${
      active ? "border-mint bg-mint/15 text-mint" : "border-line bg-surface-2 text-ink hover:border-mint hover:text-mint"
    }`;
  const field =
    "w-full border border-line bg-surface-2 px-3 py-2 text-base text-ink placeholder:text-muted focus-visible:border-mint";

  const total = skipDetails ? 2 : 3;
  const shown = skipDetails && step === 2 ? 1 : step;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="hire-title"
    >
      <div
        ref={boxRef}
        className="w-full max-w-lg border border-mint/50 bg-surface shadow-[0_0_60px_-12px_rgba(61,255,176,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-sm">
          <p id="hire-title">
            <span className="text-mint">$ hire devyansh</span>
            <span className="ml-3 text-xs text-muted">
              step {shown + 1}/{total}
            </span>
          </p>
          <button type="button" onClick={onClose} aria-label="Close" className="px-1 text-xs text-muted hover:text-mint">
            esc ✕
          </button>
        </div>

        <div className="h-0.5 bg-line">
          <div
            className="h-full bg-mint transition-[width] duration-300"
            style={{ width: `${((shown + 1) / total) * 100}%` }}
          />
        </div>

        <div className="space-y-4 p-4">
          {step === 0 && (
            <>
              <p className="text-sm text-ink">What is this about?</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {kinds.map((k, i) => (
                  <button
                    key={k}
                    type="button"
                    {...(i === 0 ? { "data-first": "" } : {})}
                    className={choice(kind === k)}
                    onClick={() => {
                      setKind(k);
                      setStep(k === "Just saying hi" ? 2 : 1);
                    }}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <label className="grid gap-1">
                <span className="tag">Company or team (optional)</span>
                <input value={team} onChange={(e) => setTeam(e.target.value)} className={field} placeholder="Acme AI" />
              </label>
              <label className="grid gap-1">
                <span className="tag">Role (optional)</span>
                <input value={role} onChange={(e) => setRole(e.target.value)} className={field} placeholder="ML engineer intern" />
              </label>
              <p className="tag">When?</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {timings.map((t) => (
                  <button key={t} type="button" className={choice(timing === t)} onClick={() => setTiming(t)}>
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(0)} className="font-mono text-xs text-muted hover:text-mint">
                  ← back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="caps min-h-10 border border-mint px-4 font-mono text-xs font-semibold text-mint hover:bg-mint hover:text-bg"
                >
                  next →
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-ink">Here is your draft. You can edit it in the form.</p>
              <pre className="whitespace-pre-wrap border border-line bg-bg/60 p-3 font-mono text-[13px] leading-relaxed text-ink/90">
                {message}
              </pre>
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(skipDetails ? 0 : 1)}
                  className="font-mono text-xs text-muted hover:text-mint"
                >
                  ← back
                </button>
                <button
                  type="button"
                  data-first=""
                  onClick={finish}
                  className="caps min-h-10 border border-mint bg-mint px-4 font-mono text-xs font-semibold text-bg hover:bg-transparent hover:text-mint"
                >
                  use this message →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

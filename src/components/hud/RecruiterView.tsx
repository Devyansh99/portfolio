"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { availability, resume } from "@/data/personal";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { achievements, timeline } from "@/data/timeline";
import { downloadResume, openOverlay } from "@/lib/ui";

const work = timeline.filter((e) => e.kind !== "education");
const school = timeline.filter((e) => e.kind === "education");
const topProjects = projects.filter((p) => p.metrics.length > 0).slice(0, 4);
const groupName = (command: string) => command.split(" ")[0];
const firstSentence = (s?: string) => (s ? s.split(/(?<=\.)\s/)[0] : "");

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="break-inside-avoid border-t border-line pt-4">
      <h3 className="caps mb-3 text-xs font-semibold tracking-[0.2em] text-amber">{title}</h3>
      {children}
    </section>
  );
}

export function RecruiterSheet() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-3xl font-bold tracking-tight text-mint">{profile.name}</p>
        <p className="mt-1 text-[15px] text-ink">
          {profile.occupation} · CS &amp; AI, {profile.school} (2027) · {profile.location}
        </p>
        <p className="mt-3 inline-flex items-center gap-2 border border-amber/50 bg-amber/10 px-2 py-1 font-mono text-xs text-amber">
          <span aria-hidden className="size-1.5 rounded-full bg-amber" />
          {availability.label} · {availability.when}
        </p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted">
          <a className="hover:text-mint" href={`mailto:${profile.email}`}>{profile.email}</a>
          <a className="hover:text-mint" href={profile.github} target="_blank" rel="noopener noreferrer">
            github.com/Devyansh99
          </a>
          <a className="hover:text-mint" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            linkedin.com/in/devyansh99
          </a>
        </p>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink/90">{profile.tagline}</p>
      </header>

      <Section title="experience">
        <ul className="space-y-3">
          {work.map((e) => (
            <li key={`${e.org}-${e.period}`} className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <p className="font-mono text-xs text-muted">{e.period}</p>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {e.title} <span className="text-mint">@ {e.org}</span>
                </p>
                {e.summary && <p className="mt-0.5 text-sm text-ink/75">{firstSentence(e.summary)}</p>}
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="selected projects">
        <ul className="grid gap-3 sm:grid-cols-2">
          {topProjects.map((p) => (
            <li key={p.id} className="border border-line bg-surface-2/60 p-3">
              <p className="text-sm font-semibold text-mint">{p.title}</p>
              <p className="text-xs text-muted">{p.kicker} · {p.period}</p>
              <p className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                {p.metrics.slice(0, 3).map((m) => (
                  <span key={m.label} className="border border-line px-1.5 py-0.5 text-ink">
                    <span className="text-amber">{m.value}</span> {m.label}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="skills">
        <dl className="grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[10rem_1fr]">
          {skillGroups.map((g) => (
            <div key={g.command} className="contents">
              <dt className="font-mono text-xs text-muted">{groupName(g.command)}</dt>
              <dd className="text-ink/90">{g.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <div className="grid gap-6 sm:grid-cols-2">
        <Section title="education">
          <ul className="space-y-2 text-sm">
            {school.map((e) => (
              <li key={`${e.org}-${e.period}`}>
                <p className="text-ink">{e.title}</p>
                <p className="text-xs text-muted">
                  {e.org} · {e.period}
                  {e.detail ? ` · ${e.detail}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="awards">
          <ul className="space-y-1.5 text-sm text-ink/90">
            {achievements.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}

export function RecruiterView({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  const btn =
    "caps min-h-10 border px-3 font-mono text-xs font-semibold transition-colors";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Recruiter mode"
      className="recruiter-in fixed inset-0 z-[85] overflow-y-auto bg-bg/97 backdrop-blur-sm"
    >
      <div className="sticky top-0 z-10 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-8">
          <p className="font-mono text-xs text-muted">
            <span className="text-mint">recruiter mode</span> · everything on one page
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={downloadResume} className={`${btn} border-mint bg-mint text-bg hover:bg-transparent hover:text-mint`}>
              resume.pdf ↓
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                openOverlay("hire");
              }}
              className={`${btn} border-line text-ink hover:border-mint hover:text-mint`}
            >
              hire
            </button>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close recruiter mode" className={`${btn} border-line text-muted hover:border-mint hover:text-mint`}>
              esc ✕
            </button>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
        <RecruiterSheet />
        <p className="mt-10 border-t border-line pt-4 font-mono text-xs text-muted">
          resume updated {resume.updated}. the full site has more detail: press esc to explore it.
        </p>
      </div>
    </div>
  );
}

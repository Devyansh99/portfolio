"use client";

import { resume } from "@/data/personal";
import { profile } from "@/data/profile";
import { downloadResume, openOverlay } from "@/lib/ui";
import { TabHeader } from "../TabHeader";
import { CaseFile } from "../CaseFile";
import { Loadout } from "../Loadout";
import { ContactComposer } from "../ContactComposer";

export function AboutTab() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <TabHeader id="about" cmd="cat about.md" title={`Who is ${profile.name}`} />

      <div className="flex flex-wrap gap-2 font-mono text-xs">
        <button
          type="button"
          onClick={downloadResume}
          className="caps min-h-10 border border-mint bg-mint px-4 font-semibold text-bg transition hover:bg-transparent hover:text-mint"
        >
          resume.pdf ↓
        </button>
        <button
          type="button"
          onClick={() => openOverlay("recruiter")}
          className="caps min-h-10 border border-line px-4 text-ink transition hover:border-mint hover:text-mint"
        >
          recruiter mode
        </button>
        <span className="self-center text-muted">updated {resume.updated}</span>
      </div>

      <CaseFile />

      <div className="mt-10 space-y-8">
        {profile.bio.map((b) => (
          <div key={b.label} className="grid gap-2 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <p className="tag sm:text-right">{b.label}</p>
            <p className="text-[15px] leading-relaxed text-ink/90">{b.text}</p>
          </div>
        ))}
      </div>

      <Loadout />

      <dl className="mt-10 grid gap-x-6 gap-y-2 border-t border-line pt-6 font-mono text-xs sm:grid-cols-[9rem_1fr]">
        {profile.facts.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted sm:text-right">{k}</dt>
            <dd className="text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      <ContactComposer />
    </div>
  );
}

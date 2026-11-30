"use client";

import { useState } from "react";
import { caseFile, idCard } from "@/data/personal";
import { Decrypt } from "./Decrypt";
import { IdCard } from "./IdCard";

function Classified({ label, value }: { label: string; value: string }) {
  const [open, setOpen] = useState(false);
  const [play, setPlay] = useState(0);
  const reveal = () => {
    if (open) return;
    setOpen(true);
    setPlay((p) => p + 1);
  };

  return (
    <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-4">
      <dt className="font-mono text-xs uppercase tracking-wider text-muted sm:text-right">{label}</dt>
      <dd>
        <button
          type="button"
          onPointerEnter={reveal}
          onFocus={reveal}
          onClick={reveal}
          aria-expanded={open}
          aria-label={open ? value : `Classified ${label}. Activate to declassify.`}
          className="classified relative text-left text-[15px] text-ink/90"
          data-open={open || undefined}
        >
          <span aria-hidden={!open} className={open ? "" : "invisible"}>
            {open ? <Decrypt text={value} hover={false} play={play} duration={600} /> : value}
          </span>
          <span aria-hidden className="classified-bar absolute inset-0 flex items-center bg-ink/90 px-2 font-mono text-[10px] tracking-[0.3em] text-bg">
            CLASSIFIED
          </span>
        </button>
      </dd>
    </div>
  );
}

export function CaseFile() {
  return (
    <section aria-labelledby="casefile-title" className="mt-8 border border-line bg-surface/40">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2 font-mono text-[11px] text-muted">
        <h3 id="casefile-title" className="tracking-[0.25em] text-amber">
          CASE FILE #{idCard.callsign}
        </h3>
        <span>
          status: <span className="text-mint">open</span> · hover or tap the redacted lines
        </span>
      </div>

      <div className="grid gap-8 p-4 sm:p-6 md:grid-cols-[17rem_1fr]">
        <IdCard />

        <div className="relative">
          <dl className="space-y-3">
            {caseFile.open.map(([k, v]) => (
              <div key={k} className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="font-mono text-xs uppercase tracking-wider text-muted sm:text-right">{k}</dt>
                <dd className="text-[15px] text-ink">
                  <Decrypt text={v} duration={500} />
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 border-t border-dashed border-line pt-6">
            <dl className="space-y-3">
              {caseFile.classified.map(([k, v]) => (
                <Classified key={k} label={k} value={v} />
              ))}
            </dl>
          </div>

          <p aria-hidden className="stamp pointer-events-none mt-8 inline-block select-none border-2 border-amber px-3 py-1 font-mono text-sm font-bold uppercase tracking-[0.3em] text-amber md:absolute md:bottom-0 md:right-0 md:mt-0">
            {caseFile.stamp}
          </p>
        </div>
      </div>
    </section>
  );
}

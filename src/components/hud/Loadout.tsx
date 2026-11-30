import type { CSSProperties } from "react";
import { loadout, type LoadoutSlot } from "@/data/personal";

function Tile({ s, i, tone = "mint" }: { s: LoadoutSlot; i: number; tone?: "mint" | "amber" }) {
  const border = tone === "mint" ? "hover:border-mint" : "hover:border-amber";
  const label = tone === "mint" ? "text-mint" : "text-amber";
  return (
    <li
      className={`loadout-tile group relative border border-line bg-surface-2/70 p-3 transition-colors ${border}`}
      style={{ "--i": i } as CSSProperties}
    >
      <p className={`font-mono text-[10px] uppercase tracking-[0.25em] ${label}`}>{s.slot}</p>
      <p className="mt-1 text-sm font-semibold text-ink">{s.name}</p>
      <p className="mt-0.5 text-xs text-muted">{s.note}</p>
      <span aria-hidden className={`absolute right-2 top-2 font-mono text-[10px] opacity-0 transition-opacity group-hover:opacity-100 ${label}`}>
        equipped
      </span>
    </li>
  );
}

export function Loadout() {
  let i = 0;
  return (
    <section aria-labelledby="loadout-title" className="mt-12">
      <h3 id="loadout-title" className="caps text-sm font-semibold tracking-[0.2em] text-mint">
        $ loadout --equipped
      </h3>
      <p className="mt-2 text-[15px] text-ink/85">What I do when I log off, and what I have picked up along the way.</p>

      <p className="tag mt-5">perks</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {loadout.perks.map((s) => (
          <Tile key={s.name} s={s} i={i++} />
        ))}
      </ul>

      <p className="tag mt-5">killstreaks</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-3">
        {loadout.streaks.map((s) => (
          <Tile key={s.name} s={s} i={i++} tone="amber" />
        ))}
      </ul>
    </section>
  );
}

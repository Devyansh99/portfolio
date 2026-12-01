"use client";

import { projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { blip, setSetting, useSettings } from "@/lib/fx";
import { openOverlay } from "@/lib/ui";
import { LocalTime } from "./LocalTime";

type TopBarProps = {
  tab: string;
  className?: string;
  onOpenShell: () => void;
};

export function TopBar({ tab, className = "", onOpenShell }: TopBarProps) {
  const { sound } = useSettings();
  return (
    <header className={`flex items-center justify-between gap-4 ${className}`}>
      <p className="min-w-0 truncate font-mono text-sm">
        <span className="text-mint">devyansh@plaksha</span>
        <span className="text-muted">:~/{tab}$</span>
        <span className="cursor" />
        <span className="ml-4 hidden text-xs text-muted md:inline">
          {projects.length} projects · 1 paper
        </span>
      </p>
      <div className="tag flex items-center gap-2 text-right sm:gap-4">
        <button
          type="button"
          data-tour="recruiter"
          onClick={() => openOverlay("recruiter")}
          className="whitespace-nowrap border border-amber bg-amber px-2.5 py-1.5 font-semibold text-bg transition hover:bg-transparent hover:text-amber"
        >
          <span className="sm:hidden">recruiter</span>
          <span className="hidden sm:inline">recruiter mode →</span>
        </button>
        <button
          type="button"
          onClick={() => openOverlay("tour")}
          aria-label="Take the tour"
          title="Take the tour"
          className="border border-line px-2.5 py-1.5 text-ink hover:border-mint hover:text-mint"
        >
          ?
        </button>
        <button
          type="button"
          onClick={() => {
            setSetting("sound", !sound);
            if (!sound) blip("unlock");
          }}
          aria-pressed={sound}
          aria-label={sound ? "Turn sound off" : "Turn sound on"}
          title={sound ? "Sound on" : "Sound off"}
          className={`border px-2.5 py-1.5 hover:border-mint hover:text-mint ${sound ? "border-mint/60 text-mint" : "border-line text-muted"}`}
        >
          <span className={sound ? "" : "line-through decoration-2"}>♪</span>
        </button>
        <button
          type="button"
          onClick={onOpenShell}
          aria-label="Focus the shell prompt"
          className="whitespace-nowrap border border-line px-2.5 py-1.5 text-ink hover:border-mint hover:text-mint"
        >
          <span className="text-mint">/</span>
          <span className="hidden sm:inline"> shell</span>
        </button>
        <span className="hidden sm:inline">{profile.location}</span>
        <span>
          <span className="hidden sm:inline">local time: </span>
          <span className="text-ink">
            <LocalTime />
          </span>
        </span>
      </div>
    </header>
  );
}

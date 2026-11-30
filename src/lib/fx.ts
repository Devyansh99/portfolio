import { useSyncExternalStore } from "react";

/* ---------- tiny persisted store ---------- */

function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage blocked: value lives for this visit only
  }
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/* ---------- settings ---------- */

export type Settings = { sound: boolean; crt: boolean };
const SETTINGS_KEY = "fx-settings";
const defaults: Settings = { sound: false, crt: false };
let settingsCache: Settings | null = null;

export function getSettings(): Settings {
  if (settingsCache === null) settingsCache = { ...defaults, ...load<Partial<Settings>>(SETTINGS_KEY, {}) };
  return settingsCache;
}

export function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  settingsCache = { ...getSettings(), [key]: value };
  save(SETTINGS_KEY, settingsCache);
  if (key === "crt") applyCrt();
  emit();
}

export function applyCrt() {
  document.documentElement.toggleAttribute("data-crt", getSettings().crt);
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings, () => defaults);
}

/* ---------- sound (Web Audio, no files) ---------- */

let ctx: AudioContext | null = null;
export type Blip = "key" | "enter" | "error" | "unlock" | "hit" | "point";

const voices: Record<Blip, [number, number, OscillatorType, number, number?]> = {
  key: [1800, 0.018, "square", 0.025],
  enter: [880, 0.07, "triangle", 0.06, 1320],
  error: [180, 0.16, "sawtooth", 0.05, 110],
  unlock: [660, 0.32, "triangle", 0.08, 1320],
  hit: [140, 0.35, "sawtooth", 0.08, 50],
  point: [1200, 0.05, "square", 0.03],
};

export function blip(kind: Blip) {
  if (!getSettings().sound) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const [freq, dur, type, vol, to] = voices[kind];
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // audio unavailable: stay silent
  }
}

/* ---------- achievements ---------- */

export const achievementList = [
  { id: "hello", name: "hello, shell", hint: "run any command" },
  { id: "explorer", name: "explorer", hint: "visit all six tabs" },
  { id: "recruiter", name: "hiring manager", hint: "open recruiter mode" },
  { id: "resume", name: "paper trail", hint: "download the resume" },
  { id: "speed", name: "faster than dev", hint: "beat 75 WPM in the race" },
  { id: "root", name: "rm -rf regret", hint: "delete everything" },
  { id: "konami", name: "old school", hint: "a code from 1986" },
  { id: "driver", name: "road inspector", hint: "dodge 15 potholes" },
  { id: "retro", name: "retro", hint: "turn on CRT mode" },
  { id: "afk", name: "afk", hint: "let the screensaver run" },
  { id: "night", name: "night owl", hint: "visit between midnight and 5am" },
  { id: "ctf", name: "capture the flag", hint: "submit all three flags" },
] as const;

export type AchievementId = (typeof achievementList)[number]["id"];
const ACH_KEY = "fx-achievements";
const UNLOCK = "hud:achievement";
let achCache: string[] | null = null;
const EMPTY: string[] = [];

export function getUnlocked(): string[] {
  if (achCache === null) achCache = load<string[]>(ACH_KEY, []);
  return achCache;
}

export function unlock(id: AchievementId) {
  if (getUnlocked().includes(id)) return;
  achCache = [...getUnlocked(), id];
  save(ACH_KEY, achCache);
  emit();
  blip("unlock");
  window.dispatchEvent(new CustomEvent<AchievementId>(UNLOCK, { detail: id }));
}

export function onUnlock(fn: (id: AchievementId) => void) {
  const h = (e: Event) => fn((e as CustomEvent<AchievementId>).detail);
  window.addEventListener(UNLOCK, h);
  return () => window.removeEventListener(UNLOCK, h);
}

export function useUnlocked(): string[] {
  return useSyncExternalStore(subscribe, getUnlocked, () => EMPTY);
}

const VISIT_KEY = "fx-visited";
export function markVisited(tab: string, total: number) {
  const seen = load<string[]>(VISIT_KEY, []);
  if (!seen.includes(tab)) {
    seen.push(tab);
    save(VISIT_KEY, seen);
  }
  if (seen.length >= total) unlock("explorer");
}

/* ---------- capture the flag ---------- */

const FLAG_KEY = "fx-flags";
const flagHashes = [
  "ZmxhZ3tsc18tYV9zZWVzX2V2ZXJ5dGhpbmd9",
  "ZmxhZ3t2aWV3X3NvdXJjZV9uZXZlcl9saWVzfQ==",
  "ZmxhZ3twb3Rob2xlX2ZyZWVfc2luY2VfMjAyNX0=",
];
export const flagCount = flagHashes.length;
export const flagHints = [
  "the shell hides names that start with a dot",
  "engineers read the source, not just the page",
  "keep the road clean: score 15 in the hidden game",
];

export function getFlags(): number[] {
  return load<number[]>(FLAG_KEY, []);
}

export type FlagResult = "new" | "dupe" | "wrong";
export function submitFlag(raw: string): { result: FlagResult; found: number[] } {
  let enc = "";
  try {
    enc = btoa(raw.trim().toLowerCase());
  } catch {
    return { result: "wrong", found: getFlags() };
  }
  const i = flagHashes.indexOf(enc);
  const found = getFlags();
  if (i < 0) return { result: "wrong", found };
  if (found.includes(i)) return { result: "dupe", found };
  const next = [...found, i].sort();
  save(FLAG_KEY, next);
  if (next.length === flagCount) unlock("ctf");
  return { result: "new", found: next };
}

export function decodeFlag(i: number) {
  return atob(flagHashes[i]);
}

/* ---------- mood ring ---------- */

export type Mood = "dawn" | "day" | "dusk" | "night";
export function moodFor(hour: number): Mood {
  if (hour >= 5 && hour < 10) return "dawn";
  if (hour >= 10 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "dusk";
  return "night";
}

export function applyMood() {
  const root = document.documentElement;
  if (root.getAttribute("data-theme") === "mood") root.setAttribute("data-mood", moodFor(new Date().getHours()));
  else root.removeAttribute("data-mood");
}

/* ---------- first-visit boot ---------- */

const BOOT_KEY = "fx-booted";
export function hasBooted() {
  return load<boolean>(BOOT_KEY, false);
}
export function markBooted() {
  save(BOOT_KEY, true);
}

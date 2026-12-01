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

export type Settings = { sound: boolean };
const SETTINGS_KEY = "fx-settings";
const defaults: Settings = { sound: false };
let settingsCache: Settings | null = null;

export function getSettings(): Settings {
  if (settingsCache === null) settingsCache = { ...defaults, ...load<Partial<Settings>>(SETTINGS_KEY, {}) };
  return settingsCache;
}

export function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  settingsCache = { ...getSettings(), [key]: value };
  save(SETTINGS_KEY, settingsCache);
  emit();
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

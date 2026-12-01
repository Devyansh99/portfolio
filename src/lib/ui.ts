import { resume } from "@/data/personal";

export type Overlay = "recruiter" | "tour" | "hire" | "race";

const OPEN = "hud:open";
const PREFILL = "hud:prefill";

export function openOverlay(name: Overlay) {
  window.dispatchEvent(new CustomEvent<Overlay>(OPEN, { detail: name }));
}

export function onOverlay(fn: (name: Overlay) => void) {
  const h = (e: Event) => fn((e as CustomEvent<Overlay>).detail);
  window.addEventListener(OPEN, h);
  return () => window.removeEventListener(OPEN, h);
}

export function prefillContact(message: string) {
  window.dispatchEvent(new CustomEvent<string>(PREFILL, { detail: message }));
}

export function onPrefill(fn: (message: string) => void) {
  const h = (e: Event) => fn((e as CustomEvent<string>).detail);
  window.addEventListener(PREFILL, h);
  return () => window.removeEventListener(PREFILL, h);
}

export function downloadResume() {
  const a = document.createElement("a");
  a.href = resume.url;
  a.download = resume.file;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function shareSite(): Promise<"shared" | "copied" | "failed"> {
  const url = window.location.origin;
  const data = {
    title: "Devyansh Agarwal, AI engineer",
    text: "AI engineer. Projects, research and experience.",
    url,
  };
  try {
    if (navigator.share) {
      await navigator.share(data);
      return "shared";
    }
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    try {
      await navigator.clipboard.writeText(url);
      return "copied";
    } catch {
      return "failed";
    }
  }
}

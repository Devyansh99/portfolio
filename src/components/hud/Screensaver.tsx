"use client";

import { useEffect, useRef, useState } from "react";
import { unlock } from "@/lib/fx";

const tones = ["text-mint", "text-amber", "text-ink"];

export function Screensaver({ onDone }: { onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [tone, setTone] = useState(0);
  const [time, setTime] = useState("");

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let x = Math.random() * (window.innerWidth - 260);
    let y = Math.random() * (window.innerHeight - 120);
    let vx = 1.1;
    let vy = 0.9;
    let raf = 0;
    const step = () => {
      const maxX = window.innerWidth - el.offsetWidth;
      const maxY = window.innerHeight - el.offsetHeight;
      x += vx;
      y += vy;
      if (x <= 0 || x >= maxX) {
        vx = -vx;
        x = Math.max(0, Math.min(maxX, x));
        setTone((t) => (t + 1) % tones.length);
      }
      if (y <= 0 || y >= maxY) {
        vy = -vy;
        y = Math.max(0, Math.min(maxY, y));
        setTone((t) => (t + 1) % tones.length);
      }
      el.style.transform = `translate(${x}px, ${y}px)`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    const tick = () => setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    const clock = window.setInterval(tick, 1000);
    const award = window.setTimeout(() => unlock("afk"), 8000);
    const armed = window.setTimeout(() => {
      window.addEventListener("pointermove", onDone);
      window.addEventListener("pointerdown", onDone);
      window.addEventListener("keydown", onDone);
      window.addEventListener("wheel", onDone);
    }, 400);
    tick();
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(clock);
      window.clearTimeout(award);
      window.clearTimeout(armed);
      window.removeEventListener("pointermove", onDone);
      window.removeEventListener("pointerdown", onDone);
      window.removeEventListener("keydown", onDone);
      window.removeEventListener("wheel", onDone);
    };
  }, [onDone]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Screensaver. Move or press a key to return." className="saver-in fixed inset-0 z-[105] cursor-none bg-black">
      <div ref={box} className={`absolute left-0 top-0 select-none font-mono transition-colors duration-500 ${tones[tone]}`}>
        <p className="text-2xl font-bold tracking-widest sm:text-3xl">devyansh.sys</p>
        <p className="mt-1 text-xs opacity-70">
          {time} · away, still shipping <span className="cursor" />
        </p>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";

type Props = { src: string; alt: string; burst?: number };

const STEP = 3;
const RADIUS = 46;
const SPRING = 0.075;
const DAMP = 0.82;

export function ParticlePortrait({ src, alt, burst = 0 }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<() => void>(() => {});

  useEffect(() => {
    const box = wrap.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let n = 0;
    let hx = new Float32Array(0);
    let hy = new Float32Array(0);
    let x = new Float32Array(0);
    let y = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let col: string[] = [];
    let raf = 0;
    let running = false;
    let px = -9999;
    let py = -9999;
    const img = new window.Image();
    img.src = src;

    const draw = () => {
      ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = col[i];
        ctx.fillRect(x[i], y[i], STEP - 0.6, STEP - 0.6);
      }
    };

    const step = () => {
      let moving = 0;
      for (let i = 0; i < n; i++) {
        let ax = (hx[i] - x[i]) * SPRING;
        let ay = (hy[i] - y[i]) * SPRING;
        const dx = x[i] - px;
        const dy = y[i] - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < RADIUS * RADIUS) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / RADIUS) * 5;
          ax += (dx / d) * f;
          ay += (dy / d) * f;
        }
        vx[i] = (vx[i] + ax) * DAMP;
        vy[i] = (vy[i] + ay) * DAMP;
        x[i] += vx[i];
        y[i] += vy[i];
        if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.05) moving++;
      }
      draw();
      if (moving > 0 || px > -9999) {
        raf = requestAnimationFrame(step);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (running || still) return;
      running = true;
      raf = requestAnimationFrame(step);
    };

    const scatter = (power: number) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = power * (0.4 + Math.random());
        vx[i] = Math.cos(a) * s;
        vy[i] = Math.sin(a) * s;
      }
      wake();
    };
    burstRef.current = () => scatter(14);

    const build = () => {
      const r = box.getBoundingClientRect();
      if (r.width < 8 || !img.naturalWidth) return;
      w = Math.round(r.width);
      h = Math.round(r.height);
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const cols = Math.floor(w / STEP);
      const rows = Math.floor(h / STEP);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      octx.drawImage(img, (cols - dw) / 2, (rows - dh) * 0.25, dw, dh);
      const data = octx.getImageData(0, 0, cols, rows).data;
      n = cols * rows;
      hx = new Float32Array(n);
      hy = new Float32Array(n);
      x = new Float32Array(n);
      y = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      col = new Array(n);
      for (let r2 = 0; r2 < rows; r2++) {
        for (let c = 0; c < cols; c++) {
          const i = r2 * cols + c;
          const k = i * 4;
          col[i] = `rgb(${data[k]},${data[k + 1]},${data[k + 2]})`;
          hx[i] = c * STEP;
          hy[i] = r2 * STEP;
          x[i] = still ? hx[i] : Math.random() * w;
          y[i] = still ? hy[i] : h + Math.random() * h * 0.6;
        }
      }
      draw();
      wake();
    };

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      wake();
    };
    const leave = () => {
      px = -9999;
      py = -9999;
      wake();
    };

    img.onload = build;
    if (img.complete) build();
    const ro = new ResizeObserver(() => {
      if (box.getBoundingClientRect().width !== w) build();
    });
    ro.observe(box);
    canvas.addEventListener("pointermove", local);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", local);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [src]);

  useEffect(() => {
    if (burst > 0) burstRef.current();
  }, [burst]);

  return (
    <div ref={wrap} className="absolute inset-0">
      <canvas ref={canvasRef} role="img" aria-label={alt} className="size-full" />
    </div>
  );
}

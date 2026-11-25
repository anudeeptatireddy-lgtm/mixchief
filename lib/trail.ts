"use client";
// Spice trail: a tiny full-screen particle layer. Fine grains + soft dust that
// shed from a moving point, fall a little, and fade. Lazily created, and the
// ticker only runs while particles exist.
import { gsap } from "gsap";

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; c: string; dust: boolean };
let cv: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let parts: P[] = [];
let running = false;
let dpr = 1;

function ensure() {
  if (cv) return;
  cv = document.createElement("canvas");
  cv.className = "spice-layer";
  document.body.appendChild(cv);
  ctx = cv.getContext("2d")!;
  const fit = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv!.width = window.innerWidth * dpr; cv!.height = window.innerHeight * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  window.addEventListener("resize", fit);
}

const tick = (_t: number, dtms: number) => {
  const dt = Math.min(dtms / 1000, 1 / 30);
  const c = ctx!;
  c.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    if (p.dust) { p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt; p.vy -= 18 * dt; }
    else { p.vy += 620 * dt; p.vx *= 1 - 1.4 * dt; p.vy *= 1 - 0.5 * dt; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    const a = p.life / p.max;
    c.fillStyle = p.c;
    if (p.dust) {
      c.globalAlpha = a * 0.22;
      c.beginPath(); c.arc(p.x, p.y, p.size * (2.2 - a), 0, 6.283); c.fill();
    } else {
      c.globalAlpha = Math.min(1, a * 1.6);
      c.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
  }
  c.globalAlpha = 1;
  if (!parts.length) { gsap.ticker.remove(tick); running = false; c.clearRect(0, 0, window.innerWidth, window.innerHeight); }
};

export type SpiceOpts = { count: number; colors: string[]; vx?: number; vy?: number; spread?: number; size?: number; life?: number; dust?: number };

/** Shed spice at (x, y). vx/vy bias the direction (e.g. opposite to travel). */
export function spice(x: number, y: number, o: SpiceOpts) {
  ensure();
  const spread = o.spread ?? 70;
  for (let i = 0; i < o.count && parts.length < 1800; i++) {
    const dust = Math.random() < (o.dust ?? 0.12);
    const life = (o.life ?? 0.9) * (0.7 + Math.random() * 0.6);
    parts.push({
      x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 12,
      vx: (o.vx ?? 0) + (Math.random() - 0.5) * spread, vy: (o.vy ?? 0) + (Math.random() - 0.5) * spread,
      life, max: life, size: dust ? (o.size ?? 2.2) * 2.4 : Math.max(0.8, (o.size ?? 2.2) * (0.5 + Math.random())),
      c: o.colors[(Math.random() * o.colors.length) | 0], dust,
    });
  }
  if (!running) { running = true; gsap.ticker.add(tick); }
}

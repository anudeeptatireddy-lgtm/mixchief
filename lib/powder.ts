// MixChief powder engine: a small canvas particle system tuned to look like
// savory spice powder. Grains fall with gravity + air drag + turbulence and
// pile into a heap (heightmap with angle-of-repose relaxation). Dust, smoke,
// embers and flakes are lighter particle kinds used for ambience.
import { gsap } from "gsap";

export const K = { GRAIN: 0, DUST: 1, SMOKE: 2, FLAKE: 3, EMBER: 4 } as const;
export type Kind = (typeof K)[keyof typeof K];

export type EmitOpts = {
  x: number; y: number; count: number;
  angle?: number; spread?: number; speed?: number; speedVar?: number;
  kind?: Kind; size?: number; sizeVar?: number; life?: number; gravity?: number;
  colors?: string[]; vx?: number; vy?: number; jitterX?: number; jitterY?: number;
};

type Floor = { x0: number; x1: number; y: number; cell: number; h: Float32Array; max: number };

const DRAG = [0.9, 3.2, 1.6, 2.6, 1.2];
const GRAV = [1, 0.04, -0.07, 0.22, -0.22];

export class Powder {
  ctx: CanvasRenderingContext2D;
  w = 0; h = 0; dpr = 1; n = 0; t = 0;
  max: number;
  x: Float32Array; y: Float32Array; vx: Float32Array; vy: Float32Array;
  life: Float32Array; maxLife: Float32Array; size: Float32Array; rot: Float32Array; vr: Float32Array; g: Float32Array;
  col: Uint16Array; kind: Uint8Array;
  colors: string[] = []; private cmap = new Map<string, number>();
  palette: string[] = ["#F5C842", "#E9A33B", "#FBE28E"];
  heapPalette: string[] = ["#F5C842", "#E9A33B", "#FBE28E"];
  floor: Floor | null = null;
  floorDecay = 0; private sinkLeft = 0;
  turbulence = 60; wind = 0;
  onTick?: (dt: number) => void;
  active = true;
  private last = 0; private ro?: ResizeObserver; private dirty = true;

  constructor(public canvas: HTMLCanvasElement, max = 3000) {
    this.ctx = canvas.getContext("2d")!;
    this.max = max;
    const f = () => new Float32Array(max);
    this.x = f(); this.y = f(); this.vx = f(); this.vy = f(); this.life = f(); this.maxLife = f();
    this.size = f(); this.rot = f(); this.vr = f(); this.g = f();
    this.col = new Uint16Array(max); this.kind = new Uint8Array(max);
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.last = performance.now();
    gsap.ticker.add(this.tick);
  }

  destroy() { gsap.ticker.remove(this.tick); this.ro?.disconnect(); }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = r.width; this.h = r.height;
    this.canvas.width = Math.max(1, Math.round(r.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(r.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.dirty = true;
  }

  private ci(c: string) {
    let i = this.cmap.get(c);
    if (i === undefined) { i = this.colors.length; this.colors.push(c); this.cmap.set(c, i); }
    return i;
  }

  emit(o: EmitOpts) {
    const kind = o.kind ?? K.GRAIN;
    const cols = o.colors ?? this.palette;
    const spread = o.spread ?? 0.4, speed = o.speed ?? 120, sv = o.speedVar ?? 60;
    const base = o.angle ?? Math.PI / 2;
    for (let k = 0; k < o.count; k++) {
      if (this.n >= this.max) return;
      const i = this.n++;
      const a = base + (Math.random() - 0.5) * spread;
      const sp = speed + (Math.random() - 0.5) * sv;
      this.x[i] = o.x + (Math.random() - 0.5) * (o.jitterX ?? 3);
      this.y[i] = o.y + (Math.random() - 0.5) * (o.jitterY ?? 3);
      this.vx[i] = Math.cos(a) * sp + (o.vx ?? 0);
      this.vy[i] = Math.sin(a) * sp + (o.vy ?? 0);
      const life = (o.life ?? 4) * (0.7 + Math.random() * 0.6);
      this.life[i] = life; this.maxLife[i] = life;
      this.size[i] = Math.max(0.6, (o.size ?? 2) + (Math.random() - 0.5) * (o.sizeVar ?? 1.2));
      this.rot[i] = Math.random() * 6.28; this.vr[i] = (Math.random() - 0.5) * 8;
      this.g[i] = o.gravity ?? GRAV[kind];
      this.kind[i] = kind;
      this.col[i] = this.ci(cols[(Math.random() * cols.length) | 0]);
    }
  }

  setFloor(x0: number, x1: number, y: number, cell = 3, max = 90) {
    const cols = Math.max(2, Math.ceil((x1 - x0) / cell));
    const prev = this.floor;
    const h = new Float32Array(cols);
    if (prev && prev.h.length === cols) h.set(prev.h);
    this.floor = { x0, x1, y, cell, h, max };
  }

  sink(seconds = 0.6) { this.sinkLeft = seconds; }
  clearFloor() { if (this.floor) this.floor.h.fill(0); }

  private kill(i: number) {
    const j = --this.n;
    if (i === j) return;
    this.x[i] = this.x[j]; this.y[i] = this.y[j]; this.vx[i] = this.vx[j]; this.vy[i] = this.vy[j];
    this.life[i] = this.life[j]; this.maxLife[i] = this.maxLife[j]; this.size[i] = this.size[j];
    this.rot[i] = this.rot[j]; this.vr[i] = this.vr[j]; this.g[i] = this.g[j];
    this.col[i] = this.col[j]; this.kind[i] = this.kind[j];
  }

  private deposit(c: number, amount: number) {
    const f = this.floor!; const h = f.h; const rep = f.cell * 0.85;
    h[c] += amount;
    let cur = c;
    for (let it = 0; it < 24; it++) {
      const l = cur - 1, r = cur + 1;
      const dl = l >= 0 ? h[cur] - h[l] : h[cur];
      const dr = r < h.length ? h[cur] - h[r] : h[cur];
      const side = dl > dr || (dl === dr && Math.random() < 0.5) ? l : r;
      const diff = side === l ? dl : dr;
      if (diff <= rep) break;
      const move = (diff - rep) / 2;
      h[cur] -= move;
      if (side < 0 || side >= h.length) break; // spills off the edge
      h[side] += move; cur = side;
    }
    if (h[c] > f.max) h[c] = f.max;
  }

  private tick = () => {
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 1 / 30);
    this.last = now;
    if (!this.active) return;
    this.t += dt;
    this.onTick?.(dt);
    if (this.n === 0 && !this.floor && !this.dirty) return;
    this.step(dt);
    this.draw();
  };

  private step(dt: number) {
    const G = 1500, T = this.turbulence, t = this.t, f = this.floor;
    for (let i = 0; i < this.n; i++) {
      const k = this.kind[i];
      this.life[i] -= dt;
      if (this.life[i] <= 0 || this.y[i] > this.h + 40 || this.y[i] < -200 || this.x[i] < -100 || this.x[i] > this.w + 100) {
        this.kill(i); i--; continue;
      }
      const drag = DRAG[k] * (k === K.GRAIN ? 1.6 / this.size[i] : 1);
      this.vy[i] += G * this.g[i] * dt;
      const turb = Math.sin(this.y[i] * 0.012 + t * 1.9 + i * 0.37) + Math.cos(this.x[i] * 0.009 - t * 1.3);
      this.vx[i] += (turb * T * (k === K.GRAIN ? 0.35 : 1) + this.wind) * dt;
      const d = Math.max(0, 1 - drag * dt);
      this.vx[i] *= d; this.vy[i] *= k === K.GRAIN ? 1 - drag * 0.35 * dt : d;
      this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt;
      if (k === K.FLAKE) this.rot[i] += this.vr[i] * dt;
      if (k === K.SMOKE) this.size[i] += dt * 22;

      if (k === K.GRAIN && f && this.x[i] >= f.x0 && this.x[i] < f.x1) {
        const c = ((this.x[i] - f.x0) / f.cell) | 0;
        const surf = f.y - f.h[c];
        if (this.y[i] >= surf && this.vy[i] > 0) {
          const s = this.size[i];
          this.deposit(c, (s * s * 0.55) / f.cell);
          if (Math.random() < 0.12) {
            this.emit({ x: this.x[i], y: surf, count: 1, kind: K.DUST, angle: -Math.PI / 2, spread: 2.4, speed: 40, speedVar: 30, size: 2.5, life: 0.9, colors: [this.colors[this.col[i]]] });
          }
          this.kill(i); i--; continue;
        }
      }
    }
    if (f) {
      const h = f.h;
      if (this.sinkLeft > 0) { this.sinkLeft -= dt; const m = Math.exp(-dt * 7); for (let c = 0; c < h.length; c++) h[c] *= m; }
      if (this.floorDecay) { const m = 1 - this.floorDecay * dt; for (let c = 0; c < h.length; c++) h[c] *= m; }
    }
  }

  private draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    this.dirty = false;
    const f = this.floor;
    if (f) this.drawHeap(f);
    for (let i = 0; i < this.n; i++) {
      const k = this.kind[i], x = this.x[i], y = this.y[i], s = this.size[i];
      const a = this.life[i] / this.maxLife[i];
      ctx.fillStyle = this.colors[this.col[i]];
      if (k === K.GRAIN) {
        ctx.globalAlpha = 1;
        const streak = Math.min(Math.abs(this.vy[i]) * 0.012, 5);
        ctx.fillRect(x - s / 2, y - s / 2 - streak, s, s + streak);
      } else if (k === K.DUST) {
        ctx.globalAlpha = a * 0.45;
        ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill();
      } else if (k === K.SMOKE) {
        ctx.globalAlpha = Math.min(a, (1 - a) * 4) * 0.1;
        ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill();
      } else if (k === K.EMBER) {
        ctx.globalAlpha = a * (0.55 + 0.45 * Math.sin(this.t * 22 + i));
        ctx.beginPath(); ctx.arc(x, y, s * 0.6, 0, 6.283); ctx.fill();
      } else {
        ctx.globalAlpha = Math.min(1, a * 3);
        const c = Math.cos(this.rot[i]), sn = Math.sin(this.rot[i]);
        ctx.setTransform(this.dpr * c, this.dpr * sn, -this.dpr * sn * 0.6, this.dpr * c * 0.6, this.dpr * x, this.dpr * y);
        ctx.fillRect(-s, -s * 0.45, s * 2, s * 0.9);
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawHeap(f: Floor) {
    const ctx = this.ctx, h = f.h, pal = this.heapPalette;
    let any = false;
    for (let c = 0; c < h.length; c++) if (h[c] > 0.4) { any = true; break; }
    if (!any) return;
    ctx.beginPath();
    ctx.moveTo(f.x0, f.y);
    for (let c = 0; c < h.length; c++) ctx.lineTo(f.x0 + c * f.cell + f.cell / 2, f.y - h[c]);
    ctx.lineTo(f.x1, f.y);
    ctx.closePath();
    ctx.fillStyle = pal[0];
    ctx.fill();
    // stable grain texture
    for (let c = 0; c < h.length; c++) {
      const hh = h[c]; if (hh < 1) continue;
      const dots = Math.min(7, (hh / 2.5) | 0) + 1;
      for (let j = 0; j < dots; j++) {
        const r1 = fract(Math.sin(c * 12.9898 + j * 78.233) * 43758.5453);
        const r2 = fract(Math.sin(c * 4.1414 + j * 19.19) * 24634.6345);
        ctx.fillStyle = pal[1 + ((c + j) % (pal.length - 1 || 1))] ?? pal[0];
        ctx.fillRect(f.x0 + c * f.cell + r2 * f.cell, f.y - r1 * hh, 1.6, 1.6);
      }
    }
    // soft lit crest
    ctx.beginPath();
    for (let c = 0; c < h.length; c++) {
      const px = f.x0 + c * f.cell + f.cell / 2, py = f.y - h[c] + 0.5;
      if (c === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 1; ctx.stroke();
  }
}

const fract = (v: number) => v - Math.floor(v);

/** Centre of an element in the coordinate space of a canvas. */
export function pointIn(el: Element, canvas: Element) {
  const r = el.getBoundingClientRect(), c = canvas.getBoundingClientRect();
  return { x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top };
}

/** Pour direction (canvas radians) for a pouch rotated by `deg` (CSS, clockwise). */
export function pourAngle(deg: number) {
  const t = (deg * Math.PI) / 180;
  return Math.atan2(-Math.cos(t), Math.sin(t));
}

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

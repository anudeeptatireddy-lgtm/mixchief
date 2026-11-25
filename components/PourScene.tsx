"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { Powder, K, pointIn, pourAngle, prefersReduced } from "@/lib/powder";
import type { Product } from "@/lib/products";
import Pouch from "./Pouch";
import CautionTape from "./CautionTape";

const NAVY = "#101A3D";
const POUR = -140;

/** Scroll-pinned "prank" scene. Scrolling tips each pouch over a bowl
 *  (Tandoori → dal, Peri Peri → Maggi, Cheese → eggs). Scroll speed controls
 *  how much powder pours; it piles up on the food, then stirs in. */
export default function PourScene({ products }: { products: Product[] }) {
  const root = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bowl = useRef<SVGSVGElement>(null);

  useGSAP(() => {
    const reduce = prefersReduced();
    const pouches = gsap.utils.toArray<HTMLElement>(".pour-pouch");
    const words = gsap.utils.toArray<HTMLElement>(".pour-word");
    const foods = gsap.utils.toArray<SVGGElement>(".food");
    const dots = gsap.utils.toArray<HTMLElement>(".pour-steps li");
    const gEl = root.current!.querySelector<HTMLElement>(".pour-g")!;
    const nameEl = root.current!.querySelector<HTMLElement>(".pour-name")!;
    const splits = words.map((w) => SplitText.create(w, { type: "chars", charsClass: "ch", mask: "chars" }));
    splits.forEach((s, i) => i && gsap.set(s.chars, { yPercent: 110 }));
    gsap.set(foods, { opacity: (i) => (i ? 0 : 1) });

    const engine = new Powder(canvas.current!, 3200);
    engine.turbulence = 45;
    const geo = { W: 180, H: 270, cx: 0, surf: 0, vw: 0, vh: 0 };
    const measure = () => {
      const s = sticky.current!.getBoundingClientRect();
      const b = bowl.current!.getBoundingClientRect();
      geo.vw = s.width; geo.vh = s.height;
      geo.W = gsap.utils.clamp(110, 190, s.width * 0.28); geo.H = geo.W * 1.5;
      pouches.forEach((p) => p.querySelector<HTMLElement>(".pouch")!.style.setProperty("--pw", `${geo.W}px`));
      const sx = b.width / 400, sy = b.height / 230;
      geo.cx = b.left - s.left + 200 * sx;
      geo.surf = b.top - s.top + 78 * sy;
      engine.setFloor(geo.cx - 150 * sx, geo.cx + 150 * sx, geo.surf, 3, 64 * sy + 20);
    };
    measure();

    const drop = () => Math.min(170, geo.vh * 0.19);
    const px = () => geo.cx + 0.321 * geo.H - geo.W / 2;
    const py = () => geo.surf - drop() - 0.383 * geo.H - geo.H / 2;

    const tl = gsap.timeline({
      defaults: { overwrite: false },
      scrollTrigger: {
        trigger: root.current, start: "top top", end: "bottom bottom", scrub: reduce ? true : 0.7,
        invalidateOnRefresh: true, onRefresh: measure,
        onToggle: (self) => { engine.active = self.isActive || engine.n > 0; },
      },
    });
    pouches.forEach((p, k) => {
      tl.fromTo(p, { x: () => geo.vw + 60, y: () => py() - 220, rotation: 40 }, { x: px, y: py, rotation: POUR, duration: 0.25, ease: "power2.out", immediateRender: true }, k);
      tl.to(p, { rotation: POUR - 14, y: () => py() + 10, duration: 0.5, ease: "sine.inOut" }, k + 0.25);
      if (k < pouches.length - 1) tl.to(p, { x: () => geo.vw + 120, y: () => -geo.H * 1.3, rotation: 30, duration: 0.25, ease: "power2.in" }, k + 0.75);
      else tl.to(p, { rotation: -20, x: () => px() + geo.W * 0.6, y: () => py() - 40, duration: 0.25, ease: "back.out(1.4)" }, k + 0.75);
    });
    tl.fromTo(".pour-tape", { scale: 2.2, opacity: 0, rotation: -16 }, { scale: 1, opacity: 1, rotation: -5, duration: 0.1, ease: "back.out(2.2)" }, 2.84);
    tl.to({}, { duration: 0.06 }, 2.94);

    let phase = 0, lastT = 0, budget = 0;
    const setPhase = (k: number) => {
      const prev = phase; phase = k;
      const p = products[k];
      engine.sink(0.8);
      engine.heapPalette = p.powder;
      gsap.to(sticky.current, { backgroundColor: p.bg, color: p.ink, "--accent": p.ink === NAVY ? NAVY : "#FFD23F", duration: 0.6, ease: "power2.out" });
      gsap.to(foods, { opacity: (i) => (i === k ? 1 : 0), duration: 0.5 });
      gsap.to(splits[prev].chars, { yPercent: k > prev ? -110 : 110, duration: 0.45, stagger: 0.02, ease: "power3.in" });
      gsap.fromTo(splits[k].chars, { yPercent: k > prev ? 110 : -110 }, { yPercent: 0, duration: 0.6, stagger: 0.025, ease: "back.out(1.7)", delay: 0.2 });
      dots.forEach((d, i) => d.classList.toggle("on", i === k));
      nameEl.textContent = p.name;
      gsap.fromTo(nameEl, { scale: 1.4 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
    };
    engine.heapPalette = products[0].powder;
    gsap.set(sticky.current, { backgroundColor: products[0].bg, color: products[0].ink, "--accent": "#FFD23F" });

    engine.onTick = () => {
      const t = tl.time();
      const k = Math.min(products.length - 1, Math.floor(t));
      if (k !== phase) setPhase(k);
      const local = t - k;
      const pouringNow = local > 0.27 && local < 0.74;
      const d = t - lastT; lastT = t;
      if (pouringNow && d > 0) budget += d * 2800;
      const g = local < 0.27 ? 0 : local > 0.74 ? 8 : ((local - 0.27) / 0.47) * 8;
      gEl.textContent = g.toFixed(1);
      if (pouringNow && !reduce) {
        const n = Math.min(Math.floor(budget), 50) + (Math.random() < 0.7 ? 2 : 1);
        budget = Math.max(0, budget - n);
        const pouch = pouches[k];
        const pt = pointIn(pouch.querySelector(".pouch-spout")!, canvas.current!);
        const ang = pourAngle(gsap.getProperty(pouch, "rotation") as number);
        engine.emit({ x: pt.x, y: pt.y, count: n, angle: ang, spread: 0.5, speed: 140, speedVar: 120, size: 2.3, sizeVar: 2, life: 4, colors: products[k].powder, jitterX: geo.W * 0.08 });
        if (Math.random() < 0.6) engine.emit({ x: pt.x, y: pt.y, count: 1, kind: K.DUST, angle: ang, spread: 1.4, speed: 50, size: 5, life: 1.6, colors: products[k].powder });
      } else budget = 0;
    };

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    return () => { engine.destroy(); splits.forEach((s) => s.revert()); window.removeEventListener("resize", onResize); };
  }, { scope: root });

  return (
    <section className="pour" id="pour" ref={root} aria-label="Watch MixChief sneak protein into everyday food">
      <div className="pour-sticky" ref={sticky}>
        <div className="pour-copy wrap">
          <p className="eyebrow">Scroll to pour</p>
          <div className="pour-words">
            {products.map((p) => (
              <h2 key={p.handle} className="head pour-word">Same {p.food}.</h2>
            ))}
          </div>
          <p className="pour-extra head">Extra gains.</p>
          <div className="pour-count">
            <b className="display">+<span className="pour-g">0.0</span>g</b>
            <span>protein snuck in with <em className="pour-name">{products[0].name}</em></span>
          </div>
          <ol className="pour-steps">
            {products.map((p, i) => <li key={p.handle} className={i === 0 ? "on" : ""}>{p.food}</li>)}
          </ol>
        </div>

        <svg className="bowl" ref={bowl} viewBox="0 0 400 230" aria-hidden>
          <ellipse cx="200" cy="222" rx="150" ry="9" fill="rgba(0,0,0,.22)" />
          <ellipse cx="200" cy="70" rx="186" ry="44" fill="#E9DFCC" stroke={NAVY} strokeWidth="5" />
          <g className="food">
            <ellipse cx="200" cy="78" rx="168" ry="34" fill="#E5AE36" />
            <path d="M90 80 q40 -18 80 0 t80 0 t70 -4" stroke="#C4861A" strokeWidth="5" fill="none" strokeLinecap="round" />
            {[[120, 70], [160, 92], [230, 66], [270, 88], [300, 74], [200, 100], [140, 84]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="2.5" fill="#3F7A2A" transform={`rotate(${i * 40} ${x} ${y})`} />)}
            {[[110, 86], [180, 70], [250, 96], [290, 66], [215, 84]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#5A3A12" />)}
          </g>
          <g className="food">
            <ellipse cx="200" cy="78" rx="168" ry="34" fill="#F2C35B" />
            {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${60 + i * 8} ${62 + i * 7} q 20 -12 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0`} stroke="#DDA23A" strokeWidth="4" fill="none" strokeLinecap="round" />)}
            {[[130, 76], [210, 92], [270, 70], [170, 96], [240, 82]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#6DBE3B" stroke={NAVY} strokeWidth="1" />)}
            {[[150, 66], [300, 86], [195, 74]].map(([x, y], i) => <rect key={i} x={x} y={y} width="9" height="9" rx="2" fill="#F07B23" stroke={NAVY} strokeWidth="1" />)}
          </g>
          <g className="food">
            <ellipse cx="200" cy="78" rx="168" ry="34" fill="#FFF1C9" />
            {[[110, 74, 26], [170, 90, 30], [240, 68, 28], [290, 88, 24], [205, 72, 22], [140, 64, 18]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.5} fill={i % 2 ? "#FFD95E" : "#FFE48C"} />)}
            {[[130, 82], [260, 80], [200, 96]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="4" ry="2" fill="#3F7A2A" />)}
          </g>
        </svg>
        <canvas ref={canvas} className="pour-canvas" aria-hidden />
        <svg className="bowl bowl-front" viewBox="0 0 400 230" aria-hidden>
          <defs><clipPath id="bowlBody"><path d="M14 70 C 22 168 92 222 200 224 C 308 222 378 168 386 70 A186 44 0 0 1 14 70 Z" /></clipPath></defs>
          <path d="M14 70 C 22 168 92 222 200 224 C 308 222 378 168 386 70 A186 44 0 0 1 14 70 Z" fill="#FFF8EC" />
          <g clipPath="url(#bowlBody)">
            <path d="M0 150 C 90 190 310 190 400 150" stroke="#FFD23F" strokeWidth="22" fill="none" />
            <path d="M0 139 C 90 179 310 179 400 139 M0 161 C 90 201 310 201 400 161" stroke={NAVY} strokeWidth="3" fill="none" />
            <path d="M40 92 C 60 150 100 190 150 205" stroke="rgba(255,255,255,.7)" strokeWidth="8" fill="none" strokeLinecap="round" />
          </g>
          <path d="M14 70 C 22 168 92 222 200 224 C 308 222 378 168 386 70 A186 44 0 0 1 14 70 Z" fill="none" stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
        </svg>

        {products.map((p) => (
          <div className="pour-pouch" key={p.handle}><Pouch p={p} width={180} /></div>
        ))}
        <div className="pour-tape"><CautionTape tilt={0} /></div>
      </div>
    </section>
  );
}

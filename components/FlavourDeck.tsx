"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { Powder, K, pointIn, prefersReduced } from "@/lib/powder";
import { formatPrice, type Product } from "@/lib/products";
import MischiefMeter from "./MischiefMeter";
import AddToCart from "./AddToCart";
import Pouch from "./Pouch";

const SLOTS = [
  { x: 0, y: 0, rotation: -3, scale: 1, zIndex: 3 },
  { x: 95, y: 26, rotation: 9, scale: 0.86, zIndex: 2 },
  { x: 175, y: 52, rotation: 17, scale: 0.74, zIndex: 1 },
];

/** A deck of pouches that shuffles: the top pouch is flung off, the chosen one
 *  spins through 360° in 3D (showing its back-of-pack) and lands with a powder
 *  burst. Each flavour brings its own ambience: tandoor embers and smoke,
 *  falling chilli flakes, or drifting cheese dust. */
export default function FlavourDeck({ products }: { products: Product[] }) {
  const [active, setActive] = useState(1);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const order = useRef<number[]>([1, 0, 2]);
  const engineRef = useRef<Powder | null>(null);
  const busy = useRef(false);
  const p = products[active];

  const { contextSafe } = useGSAP(() => {
    const cards = gsap.utils.toArray<HTMLElement>(".deck-card");
    order.current.forEach((ci, slot) => gsap.set(cards[ci], SLOTS[slot]));
    gsap.set(root.current, { backgroundColor: products[active].bg, color: products[active].ink });

    if (prefersReduced()) return;
    const engine = new Powder(canvas.current!, 1600);
    engine.turbulence = 30;
    engineRef.current = engine;
    engine.onTick = (dt) => {
      const cur = products[order.current[0]];
      const w = engine.w, h = engine.h;
      const rate = dt * 60;
      if (cur.ambient === "embers") {
        if (Math.random() < 0.35 * rate) engine.emit({ x: Math.random() * w, y: h + 10, count: 1, kind: K.EMBER, angle: -Math.PI / 2, spread: 0.6, speed: 120, speedVar: 80, size: 4, sizeVar: 3, life: 4, colors: ["#FFD23F", "#FF9A2E", "#FF6A1A"] });
        if (Math.random() < 0.12 * rate) engine.emit({ x: Math.random() * w, y: h + 30, count: 1, kind: K.SMOKE, angle: -Math.PI / 2, spread: 0.4, speed: 50, speedVar: 20, size: 30, sizeVar: 20, life: 7, colors: ["#F3E3D3"] });
      } else if (cur.ambient === "chilli") {
        if (Math.random() < 0.3 * rate) engine.emit({ x: Math.random() * w, y: -10, count: 1, kind: K.FLAKE, angle: Math.PI / 2, spread: 0.6, speed: 50, speedVar: 40, size: 5, sizeVar: 4, life: 12, colors: ["#C4161C", "#8E1010", "#E8452C", "#5E7A28", "#E0A020"] });
        if (Math.random() < 0.15 * rate) engine.emit({ x: Math.random() * w, y: h + 10, count: 1, kind: K.EMBER, angle: -Math.PI / 2, spread: 0.6, speed: 100, speedVar: 60, size: 3, life: 3, colors: ["#FFD23F", "#FF6A1A"] });
      } else {
        if (Math.random() < 0.4 * rate) engine.emit({ x: Math.random() * w, y: Math.random() * h, count: 1, kind: K.DUST, angle: -Math.PI / 2, spread: 3, speed: 20, speedVar: 20, size: 3, sizeVar: 3, life: 5, colors: ["#FFF6D0", "#E9A33B", "#FFFFFF"] });
        if (Math.random() < 0.08 * rate) engine.emit({ x: Math.random() * w, y: -10, count: 1, kind: K.GRAIN, angle: Math.PI / 2, spread: 0.3, speed: 40, gravity: 0.08, size: 3, life: 10, colors: ["#F6C945", "#E9A33B"] });
      }
    };
    const io = new IntersectionObserver(([e]) => { engine.active = e.isIntersecting; });
    io.observe(root.current!);
    return () => { engine.destroy(); io.disconnect(); };
  }, { scope: root });

  // Title + meter react to the active flavour
  useGSAP(() => {
    const split = SplitText.create(".deck-title", { type: "chars", charsClass: "ch", mask: "chars" });
    gsap.from(split.chars, { yPercent: 120, rotation: 12, duration: 0.7, stagger: 0.035, ease: "back.out(1.8)" });
    gsap.from(".deck-copy .lead, .deck-copy .chips li, .deck-copy .picker-actions", { y: 20, opacity: 0, duration: 0.5, stagger: 0.04, ease: "power2.out", delay: 0.15 });
    return () => split.revert();
  }, { scope: root, dependencies: [active], revertOnUpdate: true });

  const select = contextSafe((i: number) => {
    if (busy.current || order.current[0] === i) return;
    busy.current = true;
    const cards = gsap.utils.toArray<HTMLElement>(".deck-card", root.current);
    const prevTop = order.current[0];
    const next = [i, ...order.current.filter((x) => x !== i)];
    order.current = next;
    const np = products[i];
    const tl = gsap.timeline({ onComplete: () => { busy.current = false; } });
    // fling the current top card off to the left
    tl.to(cards[prevTop], { x: -320, y: -90, rotation: -38, duration: 0.38, ease: "power2.in" }, 0)
      .set(cards[prevTop], { zIndex: 0 }, 0.38);
    // the chosen card leaps up and spins through its back
    tl.to(cards[i], { y: -150, x: 30, scale: 1.05, rotation: 6, zIndex: 4, duration: 0.42, ease: "power2.out" }, 0.05)
      .fromTo(cards[i].querySelector(".pouch-body"), { rotationY: 0 }, { rotationY: 360, duration: 0.9, ease: "power3.inOut" }, 0.05)
      .to(cards[i], { ...SLOTS[0], duration: 0.55, ease: "back.out(1.4)" }, 0.5);
    // everyone else falls into their new slots
    next.slice(1).forEach((ci, s) => tl.to(cards[ci], { ...SLOTS[s + 1], duration: 0.6, ease: "power3.out" }, ci === prevTop ? 0.42 : 0.2));
    tl.to(root.current, { backgroundColor: np.bg, color: np.ink, duration: 0.7, ease: "power2.inOut" }, 0.1);
    tl.add(() => {
      setActive(i);
      const e = engineRef.current;
      if (!e) return;
      const pt = pointIn(cards[i].querySelector(".pouch-spout")!, canvas.current!);
      e.emit({ x: pt.x, y: pt.y, count: 220, angle: -Math.PI / 2, spread: 1.9, speed: 380, speedVar: 260, size: 2.4, sizeVar: 2, life: 3, colors: np.powder });
      e.emit({ x: pt.x, y: pt.y, count: 26, kind: K.DUST, angle: -Math.PI / 2, spread: 2.4, speed: 120, speedVar: 80, size: 8, sizeVar: 6, life: 1.8, colors: np.powder });
    }, 0.9);
    tl.fromTo(cards[i], { y: 0 }, { y: 10, duration: 0.12, yoyo: true, repeat: 1, ease: "sine.out" }, 1.05);
  });

  return (
    <section className="picker deck-section" id="flavours" ref={root}>
      <canvas ref={canvas} className="deck-canvas" aria-hidden />
      <div className="wrap picker-grid">
        <div className="deck-copy">
          <p className="eyebrow">Pick your poison</p>
          <div className="tabs" role="tablist">
            {products.map((x, n) => (
              <button key={x.handle} role="tab" aria-selected={n === active} onClick={() => select(n)} className={n === active ? "on" : ""}>{x.name}</button>
            ))}
          </div>
          <h2 className="display big deck-title" key={p.handle}>{p.name}</h2>
          <p className="lead">{p.description}</p>
          <ul className="chips">{p.tryOn.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="picker-actions">
            <AddToCart p={p} label={`Add · ${formatPrice(p.price)}`} />
            <Link href={`/shop/${p.handle}`} className="btn ghost">Details</Link>
          </div>
        </div>
        <div className="deck-visual">
          <div className="deck">
            {products.map((x, n) => (
              <button key={x.handle} className="deck-card" onClick={() => select(n)} aria-label={`Show ${x.name}`} data-handle={x.handle}>
                <Pouch p={x} width={250} eager />
              </button>
            ))}
          </div>
          <MischiefMeter level={p.meter} dark={p.ink !== "#101A3D"} size={170} />
        </div>
      </div>
    </section>
  );
}

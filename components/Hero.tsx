"use client";
import { useRef } from "react";
import Link from "next/link";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { Powder, K, pointIn, pourAngle, prefersReduced } from "@/lib/powder";
import type { Product } from "@/lib/products";
import Pouch from "./Pouch";

const POUR_ROT = -128;

/** Hero: headline that "sprinkles" in letter by letter, and a draggable revolving
 *  carousel of 3D pouches. Every few seconds the front pouch tips over and pours
 *  real particle powder into a heap that slowly settles. */
export default function Hero({ products }: { products: Product[] }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const reduce = prefersReduced();
    const items = gsap.utils.toArray<HTMLElement>(".car-item", ring.current);
    const N = items.length, STEP = 360 / N;
    const st = { rot: 0, v: 0, tiltX: -6, tiltY: 0, targetX: -6, targetY: 0 };
    let dragging = false, busy = false, pouring = -1, inView = true;

    // ---- headline sprinkle-in -------------------------------------------
    const split = SplitText.create(".hero h1", { type: "chars,words", charsClass: "ch" });
    const intro = gsap.timeline({ paused: true });
    intro
      .from(split.chars, { y: () => gsap.utils.random(-260, -120), x: () => gsap.utils.random(-30, 30), rotation: () => gsap.utils.random(-70, 70), opacity: 0, duration: 1.1, ease: "bounce.out", stagger: { each: 0.035, from: "random" } })
      .from(".hero .eyebrow, .hero .lead, .hero .picker-actions > *, .hero-stats > *", { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }, "-=0.7")
      .from(items.map((it) => it.querySelector(".pouch")), { y: 300, opacity: 0, rotationZ: () => gsap.utils.random(-40, 40), duration: 1.2, stagger: 0.12, ease: "expo.out" }, 0.2)
      .add(() => { gsap.to(".hero h1 .sneaky .ch", { rotation: (i) => (i % 2 ? 6 : -6), y: -4, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.06 }); });
    const start = () => intro.play();
    if ((window as unknown as { __mcReady?: boolean }).__mcReady) start();
    else { window.addEventListener("mc:ready", start, { once: true }); gsap.delayedCall(4, start); }

    // ---- 3D ring --------------------------------------------------------
    const R = () => Math.max(150, (stage.current!.clientWidth || 500) * 0.3);
    const layout = () => items.forEach((el, i) => { el.style.transform = `rotateY(${i * STEP}deg) translateZ(${R()}px)`; });
    layout();
    window.addEventListener("resize", layout);
    const norm = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

    const engine = new Powder(canvas.current!, 2600);
    engine.floorDecay = 0.035;
    const setFloor = () => {
      const s = pointIn(stage.current!, canvas.current!);
      const half = Math.min(260, stage.current!.clientWidth * 0.45);
      engine.setFloor(s.x - half, s.x + half, s.y + stage.current!.clientHeight * 0.47, 3, 70);
    };
    setFloor();
    window.addEventListener("resize", setFloor);

    engine.onTick = (dt) => {
      if (!dragging && !busy && !reduce) st.rot -= 11 * dt;
      if (!dragging) { st.rot += st.v * dt; st.v *= Math.pow(0.05, dt); }
      st.tiltX += (st.targetX - st.tiltX) * Math.min(1, dt * 4);
      st.tiltY += (st.targetY - st.tiltY) * Math.min(1, dt * 4);
      ring.current!.style.transform = `translateZ(${-R()}px) rotateX(${st.tiltX}deg) rotateY(${st.rot + st.tiltY}deg)`;
      items.forEach((el, i) => {
        const a = norm(i * STEP + st.rot + st.tiltY);
        el.style.setProperty("--sheen", `${50 + (a / 180) * 60}%`);
        el.style.setProperty("--dim", `${((1 - Math.cos((a * Math.PI) / 180)) / 2) * 0.5}`);
      });
      if (pouring >= 0) {
        const it = items[pouring];
        const body = it.querySelector(".pouch-body")!;
        const spout = it.querySelector(".pouch-spout")!;
        const pt = pointIn(spout, canvas.current!);
        const rot = gsap.getProperty(body, "rotation") as number;
        engine.emit({ x: pt.x, y: pt.y, count: 9, angle: pourAngle(rot), spread: 0.55, speed: 150, speedVar: 110, size: 2.2, sizeVar: 1.8, life: 4, colors: products[pouring].powder, jitterX: 10 });
        if (Math.random() < 0.5) engine.emit({ x: pt.x, y: pt.y, count: 1, kind: K.DUST, angle: pourAngle(rot), spread: 1.2, speed: 60, size: 4, life: 1.4, colors: products[pouring].powder });
      }
    };

    // ---- periodic pour --------------------------------------------------
    const pour = () => {
      if (dragging || !inView || reduce) { gsap.delayedCall(2, pour); return; }
      busy = true;
      let front = 0, best = 999;
      items.forEach((_, i) => { const a = Math.abs(norm(i * STEP + st.rot)); if (a < best) { best = a; front = i; } });
      const target = st.rot - norm(front * STEP + st.rot);
      const body = items[front].querySelector(".pouch-body")!;
      engine.heapPalette = products[front].powder;
      gsap.timeline({ onComplete: () => { busy = false; gsap.delayedCall(3.2, pour); } })
        .to(st, { rot: target, duration: 0.8, ease: "power3.inOut" })
        .to(body, { rotation: POUR_ROT, x: -40, y: -90, duration: 0.75, ease: "back.out(1.6)" })
        .add(() => { pouring = front; })
        .to(body, { rotation: POUR_ROT - 9, duration: 0.11, yoyo: true, repeat: 9, ease: "sine.inOut" })
        .add(() => { pouring = -1; })
        .to(body, { rotation: 0, x: 0, y: 0, duration: 1.1, ease: "elastic.out(1, 0.55)" });
    };
    gsap.delayedCall(2.6, pour);

    // ---- drag to spin + pointer parallax --------------------------------
    let lastX = 0, lastT = 0;
    const el = stage.current!;
    const down = (e: PointerEvent) => { if (busy) return; dragging = true; lastX = e.clientX; lastT = performance.now(); st.v = 0; el.setPointerCapture(e.pointerId); el.classList.add("grabbing"); };
    const move = (e: PointerEvent) => {
      const r = root.current!.getBoundingClientRect();
      st.targetX = -6 + ((e.clientY - r.top) / r.height - 0.5) * -10;
      st.targetY = ((e.clientX - r.left) / r.width - 0.5) * 14;
      if (!dragging) return;
      const now = performance.now(), dx = e.clientX - lastX;
      st.rot += dx * 0.45;
      st.v = (dx * 0.45) / Math.max(0.008, (now - lastT) / 1000);
      lastX = e.clientX; lastT = now;
    };
    const up = () => { dragging = false; el.classList.remove("grabbing"); };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);

    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; engine.active = inView; });
    io.observe(root.current!);

    return () => {
      engine.destroy(); io.disconnect(); split.revert();
      window.removeEventListener("resize", layout); window.removeEventListener("resize", setFloor);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
      el.removeEventListener("pointerdown", down);
    };
  }, { scope: root });

  return (
    <section className="hero" ref={root}>
      <canvas ref={canvas} className="hero-canvas" aria-hidden />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Savory protein powder · Made with pea protein isolate</p>
          <h1 className="head">Protein, but make it <span className="sneaky">sneaky.</span></h1>
          <p className="lead">Sprinkle it on the food you already love. 8g of protein in every 10g serving. No shakes. No new habits.</p>
          <div className="picker-actions">
            <Link href="/shop" className="btn">Shop the pouches</Link>
            <Link href="#pour" className="btn ghost dark">Watch the prank</Link>
          </div>
          <div className="hero-stats">
            <div><b className="display">8g</b><span>protein / 10g</span></div>
            <div><b className="display">3</b><span>bold flavours</span></div>
            <div><b className="display">0</b><span>shakers</span></div>
          </div>
        </div>
        <div className="car-stage" ref={stage} aria-label="Drag to spin the MixChief pouches">
          <div className="car-ring" ref={ring}>
            {products.map((p, i) => (
              <div className="car-item" key={p.handle}>
                <Pouch p={p} width={210} eager={i === 0} />
              </div>
            ))}
          </div>
          <p className="car-hint">Drag to spin ⟲</p>
        </div>
      </div>
    </section>
  );
}

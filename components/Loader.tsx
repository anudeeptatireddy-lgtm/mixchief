"use client";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Powder, K, pointIn, prefersReduced } from "@/lib/powder";
import type { Product } from "@/lib/products";
import Pouch from "./Pouch";

const markReady = () => {
  (window as unknown as { __mcReady?: boolean }).__mcReady = true;
  window.dispatchEvent(new Event("mc:ready"));
};

/** First-visit intro: a pouch shivers, its tear strip rips off, the powder
 *  explodes upward and the page is revealed behind a wipe. Once per session. */
export default function Loader({ products }: { products: Product[] }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [gone, setGone] = useState(false);
  const p = products[1] ?? products[0];

  useGSAP(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("mc-intro") === "1"; sessionStorage.setItem("mc-intro", "1"); } catch {}
    if (seen || prefersReduced()) { setGone(true); markReady(); return; }
    const engine = new Powder(canvas.current!, 2400);
    const count = { v: 0 };
    const countEl = root.current!.querySelector(".loader-count span")!;
    const allPowder = products.flatMap((x) => x.powder);
    const tl = gsap.timeline({ onComplete: () => { engine.destroy(); setGone(true); } });
    tl.from(".loader-pouch", { scale: 0.5, opacity: 0, rotation: -14, y: 60, duration: 0.6, ease: "back.out(1.8)" })
      .to(count, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => { countEl.textContent = String(Math.round(count.v)); } }, 0)
      .to(".loader-pouch", { rotation: 5, duration: 0.07, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.55)
      .add(() => {
        const pt = pointIn(root.current!.querySelector(".loader-strip")!, canvas.current!);
        engine.emit({ x: pt.x, y: pt.y, count: 700, angle: -Math.PI / 2, spread: 1.5, speed: 900, speedVar: 700, size: 2.6, sizeVar: 2.4, life: 3, colors: allPowder, jitterX: 120 });
        engine.emit({ x: pt.x, y: pt.y, count: 40, kind: K.DUST, angle: -Math.PI / 2, spread: 2.2, speed: 260, speedVar: 160, size: 12, sizeVar: 10, life: 1.6, colors: allPowder, jitterX: 80 });
      }, 1.15)
      .to(".loader-strip", { x: 190, y: -170, rotation: 62, duration: 0.6, ease: "power2.out" }, 1.12)
      .to(".loader-strip", { opacity: 0, duration: 0.2 }, 1.55)
      .to(".loader-pouch", { y: 40, scale: 0.94, duration: 0.18, ease: "power2.out" }, 1.12)
      .to(".loader-pouch", { y: -20, scale: 1, duration: 0.5, ease: "elastic.out(1,0.5)" }, 1.3)
      .to(".loader-count", { opacity: 0, y: 20, duration: 0.3 }, 1.4)
      .add(markReady, 1.75)
      .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "expo.inOut" }, 1.7);
  }, { scope: root });

  if (gone) return null;
  return (
    <div className="loader" ref={root} aria-hidden>
      <canvas ref={canvas} />
      <div className="loader-pouch">
        <Pouch p={p} width={170} eager />
        <i className="loader-strip" style={{ background: p.bg }} />
      </div>
      <p className="loader-count head"><span>0</span>% mischief loaded</p>
    </div>
  );
}

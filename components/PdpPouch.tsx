"use client";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Powder, K, pointIn, pourAngle, prefersReduced } from "@/lib/powder";
import type { Product } from "@/lib/products";
import Pouch from "./Pouch";

/** Product-page hero pouch: drag to turn it all the way round (the back shows
 *  the claims), or hit "Give it a shake" to pour a heap onto the plate. */
export default function PdpPouch({ p }: { p: Product }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shaking, setShaking] = useState(false);
  const api = useRef<{ shake: () => void } | null>(null);

  useGSAP((_, contextSafe) => {
    const body = root.current!.querySelector<HTMLElement>(".pouch-body")!;
    const pouch = root.current!.querySelector<HTMLElement>(".pouch")!;
    const reduce = prefersReduced();
    const sway = gsap.to(body, { rotationY: 22, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: reduce });
    gsap.from(pouch, { y: 120, rotation: -20, opacity: 0, duration: 1.1, ease: "expo.out" });
    const engine = reduce ? null : new Powder(canvas.current!, 2400);
    let pouring = false;
    if (engine) {
      engine.heapPalette = p.powder;
      const plate = () => {
        const r = pointIn(root.current!.querySelector(".pdp-plate")!, canvas.current!);
        const w = root.current!.querySelector<HTMLElement>(".pdp-plate")!.offsetWidth;
        engine.setFloor(r.x - w * 0.42, r.x + w * 0.42, r.y, 3, 60);
      };
      plate();
      window.addEventListener("resize", plate);
      engine.onTick = () => {
        const deg = gsap.getProperty(pouch, "rotation") as number;
        const sheen = 50 + (((gsap.getProperty(body, "rotationY") as number) % 360) / 180) * 50;
        pouch.style.setProperty("--sheen", `${sheen}%`);
        if (!pouring) return;
        const pt = pointIn(pouch.querySelector(".pouch-spout")!, canvas.current!);
        engine.emit({ x: pt.x, y: pt.y, count: 10, angle: pourAngle(deg), spread: 0.5, speed: 150, speedVar: 110, size: 2.4, sizeVar: 2, life: 4, colors: p.powder, jitterX: 12 });
        if (Math.random() < 0.5) engine.emit({ x: pt.x, y: pt.y, count: 1, kind: K.DUST, angle: pourAngle(deg), spread: 1.4, speed: 50, size: 6, life: 1.5, colors: p.powder });
      };
    }

    // drag to rotate the pouch all the way round
    let dragging = false, lastX = 0, vel = 0;
    const el = root.current!.querySelector<HTMLElement>(".pdp-stage")!;
    const down = contextSafe!((e: PointerEvent) => { dragging = true; lastX = e.clientX; sway.pause(); el.setPointerCapture(e.pointerId); });
    const move = contextSafe!((e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX; vel = dx;
      gsap.set(body, { rotationY: `+=${dx * 0.8}` });
    });
    const up = contextSafe!(() => {
      if (!dragging) return; dragging = false;
      const cur = gsap.getProperty(body, "rotationY") as number;
      const target = Math.round((cur + vel * 12) / 360) * 360;
      gsap.to(body, { rotationY: target, duration: 1.4, ease: "power3.out", onComplete: () => { gsap.set(body, { rotationY: 0 }); sway.restart(); } });
    });
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);

    api.current = {
      shake: contextSafe!(() => {
        sway.pause();
        setShaking(true);
        gsap.timeline({ onComplete: () => { setShaking(false); sway.restart(); } })
          .to(body, { rotationY: 0, duration: 0.3 })
          .to(pouch, { rotation: -130, x: () => pouch.offsetHeight * 0.38, y: () => -pouch.offsetHeight * 0.22, duration: 0.6, ease: "back.out(1.5)" }, 0)
          .add(() => { pouring = true; })
          .to(pouch, { rotation: -142, duration: 0.1, yoyo: true, repeat: 13, ease: "sine.inOut" })
          .add(() => { pouring = false; })
          .to(pouch, { rotation: 0, x: 0, y: 0, duration: 1, ease: "elastic.out(1,0.55)" });
      }),
    };
    return () => { engine?.destroy(); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
  }, { scope: root });

  return (
    <div className="pdp-visual" ref={root}>
      <canvas ref={canvas} className="pdp-canvas" aria-hidden />
      <div className="pdp-stage"><Pouch p={p} width={300} eager /></div>
      <div className="pdp-plate" aria-hidden />
      <div className="pdp-tools">
        <button className="btn ghost" onClick={() => api.current?.shake()} disabled={shaking}>{shaking ? "Shaking…" : "Give it a shake"}</button>
        <span>Drag the pouch to turn it round</span>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useRef } from "react";
import { Powder, K, prefersReduced } from "@/lib/powder";

export type BurstDetail = { x: number; y: number; colors?: string[]; count?: number };

/** Global overlay: the cursor sheds a little seasoning as it moves, and any
 *  component can fire `mc:burst` for a powder puff in screen space. */
export default function SprinkleLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (prefersReduced()) return;
    const engine = new Powder(ref.current!, 1400);
    engine.turbulence = 30;
    let lx = 0, ly = 0, acc = 0;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const move = (e: PointerEvent) => {
      if (!fine) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      acc += Math.hypot(dx, dy);
      if (acc < 16) return;
      acc = 0;
      engine.emit({ x: e.clientX, y: e.clientY + 6, count: 2, angle: Math.PI / 2, spread: 1, speed: 40, speedVar: 40, vx: dx * 2, size: 1.8, sizeVar: 1.2, life: 1.4, colors: ["#FFD23F", "#F2B33A", "#E07A1F", "#FF2D87"] });
    };
    const burst = (e: Event) => {
      const d = (e as CustomEvent<BurstDetail>).detail;
      engine.emit({ x: d.x, y: d.y, count: d.count ?? 90, angle: -Math.PI / 2, spread: 2.6, speed: 320, speedVar: 240, size: 2.4, sizeVar: 2, life: 1.8, colors: d.colors });
      engine.emit({ x: d.x, y: d.y, count: 14, kind: K.DUST, angle: -Math.PI / 2, spread: 3, speed: 90, size: 7, life: 1.2, colors: d.colors });
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("mc:burst", burst);
    return () => { engine.destroy(); window.removeEventListener("pointermove", move); window.removeEventListener("mc:burst", burst); };
  }, []);
  return <canvas ref={ref} className="sprinkle-layer" aria-hidden />;
}

export const burst = (d: BurstDetail) => window.dispatchEvent(new CustomEvent("mc:burst", { detail: d }));

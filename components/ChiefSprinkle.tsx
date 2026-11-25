"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { Powder, prefersReduced } from "@/lib/powder";

const SEASONING = ["#FFD23F", "#F2B33A", "#E9A33B", "#E07A1F", "#C4161C"];

/** The Chief, always mid-mischief: a live trickle of seasoning falls from his
 *  pinch and piles at his boots. Hover him and he dumps a bigger pinch. */
export default function ChiefSprinkle() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useGSAP(() => {
    gsap.to(".chief-img", { y: -10, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
    if (prefersReduced()) return;
    const engine = new Powder(canvas.current!, 900);
    engine.turbulence = 12;
    engine.heapPalette = SEASONING;
    engine.floorDecay = 0.04;
    let big = 0;
    const floor = () => { const w = engine.w; engine.setFloor(w * 0.2, w * 0.42, w * 0.665, 2, 30); };
    floor();
    window.addEventListener("resize", floor);
    engine.onTick = (dt) => {
      const img = root.current!.querySelector<HTMLElement>(".chief-img")!;
      const off = gsap.getProperty(img, "y") as number;
      const w = engine.w;
      if (Math.random() < 0.75 || big > 0) {
        engine.emit({ x: w * 0.335, y: w * 0.385 + off, count: big > 0 ? 6 : 1, angle: Math.PI / 2, spread: 0.3, speed: 30, speedVar: 30, size: 1.8, sizeVar: 1.2, life: 3, colors: SEASONING, jitterX: 6 });
      }
      big = Math.max(0, big - dt);
    };
    const enter = () => { big = 0.8; };
    root.current!.addEventListener("pointerenter", enter);
    const io = new IntersectionObserver(([e]) => { engine.active = e.isIntersecting; });
    io.observe(root.current!);
    return () => { engine.destroy(); io.disconnect(); window.removeEventListener("resize", floor); };
  }, { scope: root });
  return (
    <div className="chief" ref={root}>
      <Image className="chief-img" src="/img/logo.jpg" alt="The Chief sprinkling MixChief" width={520} height={520} />
      <canvas ref={canvas} aria-hidden />
    </div>
  );
}

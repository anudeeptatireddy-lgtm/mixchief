"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

export default function Marquee({ items, tone = "cream" }: { items: string[]; tone?: "cream" | "ink" }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const loop = gsap.to(root.current!.querySelector(".mq-track"), { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      trigger: root.current, start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const b = gsap.utils.clamp(1, 5, 1 + Math.abs(self.getVelocity()) / 500);
        gsap.to(loop, { timeScale: b, duration: 0.2, overwrite: true, onComplete: () => { gsap.to(loop, { timeScale: 1, duration: 1 }); } });
      },
    });
  }, { scope: root });
  const row = items.map((t, i) => <span key={i}>{t}<b aria-hidden>✺</b></span>);
  return (
    <div className={`mq ${tone}`} ref={root} aria-label={items.join(", ")}>
      <div className="mq-track">{row}{row}{row}{row}</div>
    </div>
  );
}

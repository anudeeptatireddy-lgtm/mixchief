"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Glossy caution tape that crawls along and whips faster as you scroll. */
export default function CautionTape({ text = "Caught adding protein again.", tilt = -2, reverse = false }: { text?: string; tilt?: number; reverse?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const parts = text.split(/(again\.?)/i);
  const unit = (k: number) => (
    <span className="tape-unit" key={k} aria-hidden={k > 0}>
      {parts.map((p, i) => (/^again/i.test(p) ? <em key={i}>{p}</em> : <span key={i}>{p}</span>))}
      <b aria-hidden>◆</b>
    </span>
  );
  useGSAP(() => {
    const track = root.current!.querySelector(".tape-track")!;
    if (reverse) gsap.set(track, { xPercent: -12.5 });
    const loop = gsap.to(track, { xPercent: reverse ? 0 : -12.5, duration: 24, ease: "none", repeat: -1 });
    const st = ScrollTrigger.create({
      trigger: root.current, start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(self.getVelocity()) / 450);
        gsap.to(loop, { timeScale: boost, duration: 0.2, overwrite: true, onComplete: () => { gsap.to(loop, { timeScale: 1, duration: 1.2 }); } });
      },
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
    });
    return () => st.kill();
  }, { scope: root });
  return (
    <div ref={root} className="tape" style={{ transform: `rotate(${tilt}deg)` }}>
      <div className="tape-track">{[0, 1, 2, 3, 4, 5, 6, 7].map(unit)}</div>
    </div>
  );
}

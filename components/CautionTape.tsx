"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Signature caution tape. Loops endlessly; scrolling speeds it up and skews it
 *  in the scroll direction, then it eases back to its idle crawl. */
export default function CautionTape({ text = "Caught adding protein again.", tilt = -2, className = "", reverse = false }: { text?: string; tilt?: number; className?: string; reverse?: boolean }) {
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
    const loop = gsap.to(track, { xPercent: reverse ? 12.5 : -12.5, duration: 22, ease: "none", repeat: -1 });
    if (reverse) gsap.set(track, { xPercent: -12.5 });
    const skew = gsap.quickTo(track, "skewX", { duration: 0.5, ease: "power3" });
    const st = ScrollTrigger.create({
      trigger: root.current, start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity();
        const boost = gsap.utils.clamp(1, 7, 1 + Math.abs(v) / 400);
        gsap.to(loop, { timeScale: (v < 0 ? -1 : 1) * boost, duration: 0.2, overwrite: true, onComplete: () => { gsap.to(loop, { timeScale: 1, duration: 1.2, ease: "power2.out" }); } });
        skew(gsap.utils.clamp(-14, 14, v / -180));
      },
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
    });
    const settle = () => { skew(0); };
    ScrollTrigger.addEventListener("scrollEnd", settle);
    return () => { st.kill(); ScrollTrigger.removeEventListener("scrollEnd", settle); };
  }, { scope: root });
  return (
    <div ref={root} className={`tape ${className}`} style={{ transform: `rotate(${tilt}deg)` }}>
      <div className="tape-track">{[0, 1, 2, 3, 4, 5, 6, 7].map(unit)}</div>
    </div>
  );
}

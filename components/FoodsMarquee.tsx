"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const foods = ["Dal", "Sabzi", "Eggs", "Maggi", "Rice", "Roti", "Poha", "Paneer", "Pasta", "Curd", "Makhana", "Fries"];

/** Two counter-scrolling rows of food names; scroll velocity whips them faster. */
export default function FoodsMarquee() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const rows = gsap.utils.toArray<HTMLElement>(".foods-track");
    const loops = rows.map((r, i) => {
      if (i % 2) gsap.set(r, { xPercent: -33.333 });
      return gsap.to(r, { xPercent: i % 2 ? 0 : -33.333, duration: 30, ease: "none", repeat: -1 });
    });
    ScrollTrigger.create({
      trigger: root.current, start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 8);
        loops.forEach((l) => gsap.to(l, { timeScale: boost, duration: 0.15, overwrite: true, onComplete: () => { gsap.to(l, { timeScale: 1, duration: 1 }); } }));
      },
    });
  }, { scope: root });
  const row = [...foods, ...foods, ...foods];
  return (
    <section className="foods" ref={root} aria-label="Foods to sneak protein into">
      <div className="foods-track">{row.map((f, n) => <span key={n}>{f}<b>✦</b></span>)}</div>
      <div className="foods-track alt">{row.map((f, n) => <span key={n}>{f}<b>●</b></span>)}</div>
    </section>
  );
}

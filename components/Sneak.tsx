"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const rows = [["Dal", "Tandoori", "#A3231A", "#F6EDE0"], ["Maggi", "Peri Peri", "#D4501A", "#F6EDE0"], ["Eggs", "Cheese", "#F2B63A", "#1B0F0B"], ["Paneer", "Tandoori", "#A3231A", "#F6EDE0"], ["Fries", "Peri Peri", "#D4501A", "#F6EDE0"], ["Pasta", "Cheese", "#F2B63A", "#1B0F0B"]];

export default function Sneak() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.utils.toArray<HTMLElement>(".srow").forEach((r) => gsap.from(r, { y: 70, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: r, start: "top 92%" } }));
  }, { scope: root });
  return (
    <section className="sneak" ref={root}>
      <div className="wrap">
        <p className="eyebrow">Sneak it into</p>
        <ul>
          {rows.map(([food, flavour, bg, ink], i) => (
            <li className="srow" key={i} style={{ "--rbg": bg, "--rink": ink } as React.CSSProperties}>
              <span className="xl">{food}</span><em>+ {flavour}</em>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

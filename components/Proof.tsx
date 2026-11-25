"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";

const stats = [["8g", "protein in every 10g serving"], ["0", "shakers, tubs or new routines"], ["100%", "pea protein isolate, plant-powered"]];

export default function Proof() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(".proof-photo img", { yPercent: -9, scale: 1.16 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: ".proof-photo", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(".stat", { y: 60, opacity: 0, duration: 0.9, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: ".stats", start: "top 80%" } });
    gsap.from(".stat b", { scale: 0.7, transformOrigin: "left bottom", duration: 1, stagger: 0.15, ease: "back.out(1.6)", scrollTrigger: { trigger: ".stats", start: "top 80%" } });
  }, { scope: root });
  return (
    <section className="proof" ref={root}>
      <div className="wrap proof-grid">
        <div className="proof-photo">
          <Image src="/photos/tandoori-kitchen.webp" alt="MixChief Tandoori pouch on a kitchen counter" fill sizes="(max-width: 860px) 90vw, 480px" style={{ objectFit: "cover" }} />
        </div>
        <div className="proof-copy">
          <p className="eyebrow">Honest labels</p>
          <h2 className="xl">Said plainly.</h2>
          <div className="stats">{stats.map(([n, t]) => <div className="stat" key={n}><b className="xl">{n}</b><span>{t}</span></div>)}</div>
        </div>
      </div>
    </section>
  );
}

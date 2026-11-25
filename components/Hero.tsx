"use client";
import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const LINES = ["Protein,", "but make it", "sneaky."];

/** Jones-style hero: giant condensed headline over a flat colour, a tilted real
 *  photograph that drifts with scroll and leans toward the cursor. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const intro = gsap.timeline({ paused: true });
    intro
      .from(".hero h1 .line > span", { yPercent: 115, duration: 1.1, ease: "expo.out", stagger: 0.12 })
      .from(".hero-photo", { y: 140, rotation: 9, opacity: 0, duration: 1.4, ease: "expo.out" }, 0.1)
      .from(".hero-copy .eyebrow, .hero-copy .lead, .hero-copy .row > *", { y: 28, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }, 0.55)
      .from(".hero-badge", { scale: 0, rotation: -90, duration: 1, ease: "back.out(1.7)" }, 0.9);
    const w = window as unknown as { __mcReady?: boolean };
    const start = () => intro.play();
    if (w.__mcReady) start(); else { window.addEventListener("mc:ready", start, { once: true }); gsap.delayedCall(8, start); }
    if (reduce) { intro.progress(1); return; }

    gsap.to(".hero-badge-ring", { rotation: 360, duration: 24, ease: "none", repeat: -1 });
    gsap.to(".hero-photo-img", { yPercent: 9, scale: 1.12, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero-photo", { yPercent: -7, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero h1", { yPercent: -12, opacity: 0.2, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 30%", scrub: true } });

    const photo = root.current!.querySelector<HTMLElement>(".hero-tilt")!;
    const rx = gsap.quickTo(photo, "rotationX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(photo, "rotationY", { duration: 0.8, ease: "power3" });
    const mv = (e: PointerEvent) => {
      const r = root.current!.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
    };
    window.addEventListener("pointermove", mv);
    return () => window.removeEventListener("pointermove", mv);
  }, { scope: root });

  return (
    <section className="hero" ref={root}>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Savory protein powder · Pea protein isolate</p>
          <h1 className="xl">
            {LINES.map((l, i) => <span className="line" key={l}><span>{i === 2 ? <em>{l}</em> : l}</span></span>)}
          </h1>
          <p className="lead">Sprinkle it on dal, Maggi, eggs, sabzi. 8g of protein in every 10g serving. Nobody has to know.</p>
          <div className="row">
            <Link href="/shop" className="btn cream">Shop the pouches</Link>
            <Link href="#flavours" className="btn line-btn">See flavours</Link>
          </div>
        </div>
        <div className="hero-photo">
          <div className="hero-tilt">
            <div className="hero-photo-frame">
              <Image className="hero-photo-img" src="/photos/hero-red-set.webp" alt="MixChief Tandoori, Peri Peri and Cheese pouches with paneer tikka, Maggi, dal and fresh chillies" fill priority sizes="(max-width: 860px) 90vw, 520px" style={{ objectFit: "cover" }} />
            </div>
          </div>
          <svg className="hero-badge" viewBox="0 0 200 200" aria-hidden>
            <circle cx="100" cy="100" r="96" fill="#F4C03B" />
            <g className="hero-badge-ring" style={{ transformOrigin: "100px 100px" }}>
              <defs><path id="ring" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" /></defs>
              <text fontFamily="var(--head)" fontSize="16" fill="#1B0F0B"><textPath href="#ring" textLength="446" lengthAdjust="spacing">MADE WITH PEA PROTEIN ISOLATE • 8G PER 10G •</textPath></text>
            </g>
            <text x="100" y="116" textAnchor="middle" fontFamily="var(--head)" fontSize="56" fill="#1B0F0B">8g</text>
          </svg>
        </div>
      </div>
    </section>
  );
}

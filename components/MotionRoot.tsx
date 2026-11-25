"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReduced } from "@/lib/powder";

/** Smooth scrolling (Lenis driven by GSAP's ticker), scroll reveals and
 *  magnetic buttons, re-wired on every route change. */
export default function MotionRoot() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReduced()) return;
    const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -70 } });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const w = window as unknown as { __mcReady?: boolean };
    if (!w.__mcReady) { lenis.stop(); window.addEventListener("mc:ready", () => lenis.start(), { once: true }); }
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => { gsap.ticker.remove(raf); lenis.destroy(); window.removeEventListener("load", refresh); };
  }, []);

  useGSAP(() => {
    (window as unknown as { __lenis?: Lenis }).__lenis?.scrollTo(0, { immediate: true });
    if (prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      const parent = el.parentElement!;
      const idx = Array.from(parent.children).indexOf(el);
      const card = el.dataset.reveal === "card";
      gsap.from(el, {
        y: card ? 120 : 50, opacity: 0, rotation: card ? (idx % 2 ? 7 : -7) : 0, scale: card ? 0.9 : 1,
        duration: card ? 1 : 0.8, delay: idx * 0.08, ease: card ? "back.out(1.5)" : "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    });
    const btns = gsap.utils.toArray<HTMLElement>(".btn, .cart-btn");
    const offs = btns.map((b) => {
      const xTo = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" });
      const yTo = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
      const mv = (e: PointerEvent) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.3); yTo((e.clientY - r.top - r.height / 2) * 0.4); };
      const lv = () => { gsap.to(b, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1,0.4)" }); };
      b.addEventListener("pointermove", mv); b.addEventListener("pointerleave", lv);
      return () => { b.removeEventListener("pointermove", mv); b.removeEventListener("pointerleave", lv); };
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => { offs.forEach((o) => o()); clearTimeout(t); };
  }, { dependencies: [pathname], revertOnUpdate: true });

  return null;
}

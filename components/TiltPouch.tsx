"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import type { Product } from "@/lib/products";
import Pouch from "./Pouch";

/** Pouch that follows the pointer in 3D, with the foil sheen sliding across. */
export default function TiltPouch({ p, width = 220 }: { p: Product; width?: number }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP((_, contextSafe) => {
    const body = root.current!.querySelector<HTMLElement>(".pouch-body")!;
    const rx = gsap.quickTo(body, "rotationX", { duration: 0.6, ease: "power3" });
    const ry = gsap.quickTo(body, "rotationY", { duration: 0.6, ease: "power3" });
    gsap.to(root.current!.querySelector(".pouch"), { y: -8, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1, delay: Math.random() });
    const card = root.current!.closest<HTMLElement>("[data-card]") ?? root.current!;
    const mv = contextSafe!((e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      ry(x * 34); rx(-y * 22);
      root.current!.style.setProperty("--sheen", `${50 + x * 90}%`);
    });
    const lv = contextSafe!(() => { gsap.to(body, { rotationX: 0, rotationY: 0, duration: 1.2, ease: "elastic.out(1,0.4)" }); });
    card.addEventListener("pointermove", mv); card.addEventListener("pointerleave", lv);
    return () => { card.removeEventListener("pointermove", mv); card.removeEventListener("pointerleave", lv); };
  }, { scope: root });
  return <div className="tilt-pouch" ref={root}><Pouch p={p} width={width} /></div>;
}

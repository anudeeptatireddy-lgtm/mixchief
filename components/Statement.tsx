"use client";
import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

export default function Statement() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let split: SplitText | undefined;
    document.fonts.ready.then(() => {
      split = SplitText.create(root.current!.querySelector("p.xl"), { type: "words" });
      gsap.fromTo(split.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.2, ease: "none", scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 62%", scrub: true } });
    });
    return () => split?.revert();
  }, { scope: root });
  return (
    <section className="statement" ref={root} id="how">
      <div className="wrap">
        <p className="eyebrow">Why it exists</p>
        <p className="xl">Most of us know we should eat more protein. Very few of us want another <em>shake</em>. So we hid it in the <em>masala</em>.</p>
      </div>
    </section>
  );
}

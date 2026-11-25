"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

const TEXT = ["CAUGHT ADDING PROTEIN", "AGAIN."];
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const markReady = () => {
  (window as unknown as { __mcReady?: boolean }).__mcReady = true;
  window.dispatchEvent(new Event("mc:ready"));
};

type Strip = { id: number; cx: number; cy: number; len: number; th: number; rot: number; z: number; shift: number };

/** First-visit gate: the whole screen is wrapped in crisscrossed caution tape.
 *  Click, tap or swipe across a strip to rip it off; rip them all to enter. */
export default function TapeGate() {
  const root = useRef<HTMLDivElement>(null);
  const [strips, setStrips] = useState<Strip[]>([]);
  const [left, setLeft] = useState(0);
  const [gone, setGone] = useState(false);
  const torn = useRef(new Set<number>());
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    try { sessionStorage.setItem("mc-gate", "1"); } catch {}
    document.documentElement.classList.remove("mc-lock");
    markReady();
    gsap.to(root.current, { opacity: 0, duration: 0.35, onComplete: () => setGone(true) });
  };

  // Build a layout that covers every pixel: overlapping near-horizontal strips + diagonal ones on top.
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("mc-gate") === "1" && !location.search.includes("tape"); } catch {}
    if (seen || reduced()) { document.documentElement.classList.remove("mc-lock"); setGone(true); markReady(); return; }
    const W = window.innerWidth, H = window.innerHeight;
    const th = Math.min(150, Math.max(84, H * 0.14));
    const len = Math.hypot(W, H) * 1.3;
    let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const out: Strip[] = [];
    const step = th * 0.58;
    for (let y = -th * 0.4, i = 0; y < H + th * 0.6; y += step, i++) {
      out.push({ id: out.length, cx: W / 2 + (rnd() - 0.5) * 80, cy: y + (rnd() - 0.5) * 14, len, th, rot: (rnd() - 0.5) * 7, z: Math.floor(rnd() * 8), shift: rnd() * 600 });
    }
    const nd = Math.max(5, Math.round(W / 190));
    for (let i = 0; i < nd; i++) {
      const sign = i % 2 ? 1 : -1;
      out.push({ id: out.length, cx: ((i + 0.5) / nd) * W + (rnd() - 0.5) * 120, cy: H * (0.2 + rnd() * 0.6), len, th: th * 0.92, rot: sign * (28 + rnd() * 26), z: 10 + i, shift: rnd() * 600 });
    }
    setStrips(out); setLeft(out.length);
  }, []);

  const tear = (el: HTMLElement, dx: number, dy: number) => {
    const id = Number(el.dataset.id);
    if (torn.current.has(id)) return;
    torn.current.add(id);
    const W = window.innerWidth, H = window.innerHeight;
    let ux = dx, uy = dy;
    const m = Math.hypot(ux, uy);
    if (m < 6) { ux = Math.random() < 0.5 ? -1 : 1; uy = (Math.random() - 0.5) * 0.8; } else { ux /= m; uy /= m; }
    const inner = el.querySelector(".strip-in")!;
    gsap.timeline({
      onComplete: () => {
        el.remove();
        setLeft(strips.length - torn.current.size);
        if (torn.current.size >= strips.length) finish();
      },
    })
      .to(inner, { scaleY: 0.82, skewX: -5 * Math.sign(ux || 1), duration: 0.1, ease: "power2.out" })
      .to(el, { filter: "drop-shadow(0 26px 22px rgba(20,10,0,.55))", duration: 0.1 }, 0)
      .to(el, { x: ux * W * 1.15, y: uy * H * 0.9 + H * 0.28, rotation: `+=${(Math.random() - 0.5) * 70}`, rotationX: 60 + Math.random() * 60, rotationY: (Math.random() - 0.5) * 120, scale: 1.25, opacity: 0, duration: 0.8, ease: "power2.in" }, 0.06);
    setLeft(strips.length - torn.current.size);
  };

  const ripAll = () => {
    const els = gsap.utils.toArray<HTMLElement>(".strip", root.current);
    els.sort(() => Math.random() - 0.5);
    els.forEach((el, i) => gsap.delayedCall(i * 0.07, () => tear(el, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 1.2)));
  };

  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const sx = e.clientX, sy = e.clientY;
    let done = false;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!done && Math.hypot(dx, dy) > 22) { done = true; tear(el, dx, dy); cleanup(); }
    };
    const up = () => { if (!done) { done = true; tear(el, 0, 0); } cleanup(); };
    const cleanup = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  };

  // entrance: strips slap onto the screen
  useEffect(() => {
    if (!strips.length || !root.current) return;
    gsap.from(root.current.querySelectorAll(".strip"), { scale: 1.4, opacity: 0, duration: 0.4, ease: "power3.out", stagger: { each: 0.035, from: "random" } });
    gsap.from(".gate-ui", { y: 30, opacity: 0, duration: 0.6, delay: 0.7, ease: "power3.out" });
  }, [strips]);

  if (gone) return null;
  const phrase = (shift: number) => (
    <span className="strip-text" style={{ transform: `translateX(${-shift}px)` }}>
      {Array.from({ length: 14 }).map((_, i) => (
        <span key={i}>{TEXT[0]} <em>{TEXT[1]}</em><b aria-hidden>◆</b></span>
      ))}
    </span>
  );
  return (
    <div className="gate" ref={root} role="dialog" aria-label="Tear the caution tape to enter">
      {strips.length === 0 && <div className="gate-fill" />}
      {strips.map((s) => (
        <button key={s.id} data-id={s.id} className="strip" aria-label="Tear off this tape" onPointerDown={onDown}
          style={{ width: s.len, height: s.th, left: s.cx - s.len / 2, top: s.cy - s.th / 2, transform: `rotate(${s.rot}deg)`, zIndex: s.z, fontSize: s.th * 0.5 }}>
          <span className="strip-in">{phrase(s.shift)}</span>
        </button>
      ))}
      {strips.length > 0 && (
        <div className="gate-ui">
          <p>Tear the tape to enter</p>
          <span>{left} left</span>
          <button onClick={ripAll}>Rip them all</button>
          <button onClick={finish}>Skip</button>
        </div>
      )}
    </div>
  );
}

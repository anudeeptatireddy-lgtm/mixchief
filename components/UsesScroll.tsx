"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/* The "make a pizza by scrolling" template, retold as all the ways to use MixChief.
 * Four pinned, scroll-scrubbed scenes:
 *   1. Assemble: ingredients fly in around a thali while the pouch slides in.
 *   2. Bland → bold: a desaturated photo peels away in strips to reveal colour.
 *   3. Fan-out: six dishes stacked in one spot spread across the screen.
 *   4. Cross-fade: dips, chips, eggs, toast, Maggi, paratha, each with its flavour. */

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Sprite = { src: string; l: number; t: number; w: number; r: number; fx: string; fy: string; fr: number };
const SPRITES: Sprite[] = [
  { src: "/v3/i-coriander.webp", l: 4, t: 6, w: 20, r: -18, fx: "-70vw", fy: "-40vh", fr: -120 },
  { src: "/v3/i-chilli.webp", l: 64, t: 2, w: 30, r: 22, fx: "60vw", fy: "-60vh", fr: 90 },
  { src: "/v3/i-greenchilli.webp", l: -6, t: 58, w: 30, r: 12, fx: "-80vw", fy: "40vh", fr: -60 },
  { src: "/v3/i-driedchilli.webp", l: 70, t: 64, w: 30, r: -14, fx: "70vw", fy: "50vh", fr: 80 },
  { src: "/v3/i-lemon.webp", l: 22, t: 74, w: 22, r: 0, fx: "-30vw", fy: "70vh", fr: 140 },
  { src: "/v3/i-garlic.webp", l: 58, t: 76, w: 18, r: 0, fx: "40vw", fy: "70vh", fr: -90 },
  { src: "/v3/i-tomato.webp", l: -14, t: 26, w: 24, r: 0, fx: "-90vw", fy: "-10vh", fr: 0 },
  { src: "/v3/i-mint.webp", l: 30, t: -6, w: 14, r: 30, fx: "-10vw", fy: "-70vh", fr: 200 },
];

function Assemble() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "+=160%", pin: true, scrub: 1 } });
    tl.from(".as-dish", { scale: 0.7, rotation: -40, opacity: 0.3, duration: 4, ease: "power3.out" }, 0)
      .from(".as-pouch", { x: "60vw", rotation: 30, duration: 4, ease: "power3.out" }, 0.5);
    gsap.utils.toArray<HTMLElement>(".as-sprite").forEach((el, i) => {
      tl.from(el, { x: el.dataset.fx, y: el.dataset.fy, rotation: Number(el.dataset.fr), duration: 4, ease: "power3.inOut" }, i * 0.25);
    });
    tl.from(".as-caption", { y: 40, opacity: 0, duration: 1.4 }, 3.6)
      .to(".as-head", { y: -30, opacity: 0.35, duration: 2 }, 3.4);
  }, { scope: root });
  return (
    <section className="as" ref={root}>
      <div className="as-head"><p className="eyebrow">How it works</p><h2 className="xl">Make any meal<br />stronger by scrolling</h2></div>
      <div className="as-stage">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="as-dish" src="/v3/u-thali.webp" alt="A thali of dal, curd and sabzi" />
        {SPRITES.map((s) => (
          <img key={s.src} className="as-sprite" src={s.src} alt="" data-fx={s.fx} data-fy={s.fy} data-fr={s.fr}
            style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, transform: `rotate(${s.r}deg)` }} />
        ))}
        <img className="as-pouch" src="/v3/tandoori-pile.webp" alt="MixChief Tandoori pouch" />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <p className="as-caption">Same thali. <b>+8g protein.</b> Nobody noticed.</p>
    </section>
  );
}

function BlandToBold() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "+=120%", pin: true, scrub: 1 } });
    tl.to(".bb-top", { height: 0, duration: 4, stagger: { each: 0.35, from: "center" }, ease: "power2.inOut" })
      .to(".bb-before", { opacity: 0, y: -30, duration: 0.8 }, 1.8)
      .from(".bb-after", { opacity: 0, y: 30, duration: 0.8 }, 2.2);
  }, { scope: root });
  const cols = [0, 1, 2, 3, 4];
  return (
    <section className="bb" ref={root}>
      <div className="bb-copy">
        <h2 className="xl bb-before">From bland…</h2>
        <h2 className="xl bb-after">…to <em>bold.</em></h2>
        <p className="lead">One pinch changes the whole plate. Draw attention to the flavour you want the most.</p>
      </div>
      <div className="bb-photo">
        {cols.map((c) => (
          <div className="bb-col" key={c}>
            <span className="bb-bottom" style={{ backgroundPosition: `${c * 25}% 50%` }} />
            <span className="bb-top" style={{ backgroundPosition: `${c * 25}% 50%` }} />
          </div>
        ))}
      </div>
    </section>
  );
}

const FAN = [
  { src: "/v3/u-fries.webp", label: "Fries", x: -30, y: -14 },
  { src: "/v3/u-omelette.webp", label: "Omelette", x: 0, y: -16 },
  { src: "/v3/u-masalatoast.webp", label: "Masala toast", x: 30, y: -14 },
  { src: "/v3/u-pasta.webp", label: "Pasta", x: -30, y: 16 },
  { src: "/v3/u-soup.webp", label: "Soup", x: 0, y: 18 },
  { src: "/v3/u-veggiedip.webp", label: "Veggie dip", x: 30, y: 16 },
];

function FanOut() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const items = gsap.utils.toArray<HTMLElement>(".fan-item");
    const px = (el: HTMLElement) => (Number(el.dataset.x) / 100) * window.innerWidth;
    const py = (el: HTMLElement) => (Number(el.dataset.y) / 100) * window.innerHeight;
    items.forEach((el) => gsap.set(el, { xPercent: -50, yPercent: -50, x: () => px(el), y: () => py(el) }));
    if (reduced()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "+=140%", pin: true, scrub: 1, invalidateOnRefresh: true } });
    items.forEach((el, i) => {
      tl.fromTo(el, { x: 0, y: 0, scale: 0.8, rotation: (i - 2.5) * 9 }, { x: () => px(el), y: () => py(el), scale: 1, rotation: 0, duration: 4, ease: "power3.inOut" }, 0);
    });
    tl.from(".fan-item span", { opacity: 0, y: 14, stagger: 0.15, duration: 1 }, 3)
      .from(".fan-head .lead", { opacity: 0, duration: 1 }, 2.6);
  }, { scope: root });
  return (
    <section className="fan" ref={root}>
      <div className="fan-head"><h2 className="xl">Sprinkle it on <em>anything</em></h2><p className="lead">Savory, not sweet. If it can take salt, it can take MixChief.</p></div>
      {FAN.map((f) => (
        <figure key={f.src} className="fan-item" data-x={f.x} data-y={f.y}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.src} alt={f.label} />
          <span>{f.label}</span>
        </figure>
      ))}
    </section>
  );
}

const WAYS = [
  { src: "/v3/u-dip.webp", title: "Dips", line: "Stir into hung curd or hummus.", flavour: "Peri Peri", bg: "#E0662F", pouch: "/v3/peri-pouch.webp" },
  { src: "/v3/u-chips.webp", title: "Chips", line: "Toss warm chips in a bag with a spoonful.", flavour: "Cheese", bg: "#EDB83C", pouch: "/v3/cheese-pouch.webp" },
  { src: "/v3/u-bhurji.webp", title: "Eggs", line: "Into the bhurji, just before it sets.", flavour: "Tandoori", bg: "#B5372B", pouch: "/v3/tandoori-pouch.webp" },
  { src: "/v3/u-toast.webp", title: "Toast", line: "Over avocado or butter, while it's hot.", flavour: "Peri Peri", bg: "#E0662F", pouch: "/v3/peri-pouch.webp" },
  { src: "/v3/u-maggi.webp", title: "Maggi", line: "Add with the tastemaker. Nobody will ask.", flavour: "Cheese", bg: "#EDB83C", pouch: "/v3/cheese-pouch.webp" },
  { src: "/v3/u-paratha.webp", title: "Paratha", line: "Into the dough, or dusted on top.", flavour: "Tandoori", bg: "#B5372B", pouch: "/v3/tandoori-pouch.webp" },
];

function CrossFade() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const steps = gsap.utils.toArray<HTMLElement>(".cf-step");
    gsap.set(steps, { autoAlpha: (i: number) => (i ? 0 : 1) });
    if (reduced()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: `+=${WAYS.length * 70}%`, pin: true, scrub: 0.8 } });
    steps.forEach((s, i) => {
      if (!i) return;
      const prev = steps[i - 1];
      const at = i * 4;
      tl.to(prev, { autoAlpha: 0, duration: 1.2 }, at)
        .to(prev.querySelector(".cf-dish"), { scale: 0.85, rotation: -25, y: -60, duration: 1.6 }, at)
        .fromTo(s, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, at + 0.6)
        .fromTo(s.querySelector(".cf-dish"), { scale: 1.15, rotation: 25, y: 60 }, { scale: 1, rotation: 0, y: 0, duration: 1.8 }, at + 0.6)
        .fromTo(s.querySelector(".cf-pouch"), { x: 120, rotation: 18 }, { x: 0, rotation: 8, duration: 1.8 }, at + 0.8)
        .to(root.current, { backgroundColor: WAYS[i].bg, duration: 1.4 }, at + 0.3);
    });
    tl.to({}, { duration: 2 });
  }, { scope: root });
  return (
    <section className="cf" ref={root} style={{ backgroundColor: WAYS[0].bg }}>
      <p className="eyebrow cf-eyebrow">12 ways to sneak it in</p>
      {WAYS.map((w, i) => (
        <div className="cf-step" key={w.title}>
          <div className="cf-copy">
            <span className="cf-n">{String(i + 7).padStart(2, "0")} / 12</span>
            <h2 className="xl">{w.title}</h2>
            <p className="lead">{w.line}</p>
            <span className="cf-pill">+ {w.flavour}</span>
          </div>
          {/* eslint-disable @next/next/no-img-element */}
          <img className="cf-dish" src={w.src} alt={w.title} />
          <img className="cf-pouch" src={w.pouch} alt={`MixChief ${w.flavour}`} />
          {/* eslint-enable @next/next/no-img-element */}
        </div>
      ))}
    </section>
  );
}

export default function UsesScroll() {
  return (
    <>
      <Assemble />
      <BlandToBold />
      <FanOut />
      <CrossFade />
    </>
  );
}

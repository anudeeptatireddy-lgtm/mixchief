"use client";
import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { formatPrice, type Product } from "@/lib/products";
import AddToCart from "./AddToCart";

/** Three full-width flavour cards that stack as you scroll; the photo inside each drifts. */
export default function FlavourStack({ products }: { products: Product[] }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = gsap.utils.toArray<HTMLElement>(".fcard", root.current);
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (next) gsap.fromTo(card, { scale: 1, filter: "brightness(1)" }, { scale: 0.93, filter: "brightness(.72)", ease: "none", scrollTrigger: { trigger: next, start: "top 85%", end: "top 12%", scrub: true } });
      gsap.fromTo(card.querySelector(".fcard-photo img"), { yPercent: -7, scale: 1.12 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }, { scope: root });
  return (
    <section className="flavours" id="flavours" ref={root}>
      <div className="wrap flavours-head"><p className="eyebrow">The lineup</p><h2 className="xl">Three flavours.<br />One prank.</h2></div>
      <div className="fstack">
        {products.map((p, i) => (
          <article key={p.handle} className="fcard" style={{ background: p.color, color: p.ink, top: `calc(84px + ${i} * 22px)` }}>
            <div className="fcard-copy">
              <span className="fcard-n">0{i + 1}</span>
              <h3 className="xl">{p.name}</h3>
              <p className="lead">{p.description}</p>
              <ul className="chips">{p.tryOn.map((t) => <li key={t}>{t}</li>)}</ul>
              <div className="heat" aria-label={`Heat ${p.heat} of 5`}>Heat {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= p.heat ? "on" : ""} />)}</div>
              <div className="row">
                <AddToCart p={p} label={`Add · ${formatPrice(p.price)}`} className="btn" />
                <Link href={`/shop/${p.handle}`} className="btn line-btn">Details</Link>
              </div>
            </div>
            <div className="fcard-photo">
              <Image src={p.photo.src} alt={p.photo.alt} fill sizes="(max-width: 860px) 90vw, 560px" style={{ objectFit: "cover", objectPosition: p.photo.pos }} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

"use client";
import { useState } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import type { Photo } from "@/lib/products";

export default function ProductGallery({ photos }: { photos: Photo[] }) {
  const [i, setI] = useState(0);
  const pick = (n: number) => {
    if (n === i) return;
    gsap.fromTo(".gal-main img", { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" });
    setI(n);
  };
  const p = photos[i];
  return (
    <div className="gal">
      <div className="gal-main"><Image key={p.src + p.pos} src={p.src} alt={p.alt} fill priority sizes="(max-width: 860px) 92vw, 560px" style={{ objectFit: "cover", objectPosition: p.pos }} /></div>
      <div className="gal-thumbs">
        {photos.map((t, n) => (
          <button key={t.src + t.pos} className={n === i ? "on" : ""} onClick={() => pick(n)} aria-label={`Photo ${n + 1}`}>
            <Image src={t.src} alt="" fill sizes="110px" style={{ objectFit: "cover", objectPosition: t.pos }} />
          </button>
        ))}
      </div>
    </div>
  );
}

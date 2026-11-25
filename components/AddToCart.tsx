"use client";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useCart } from "@/lib/cart";
import type { Product } from "@/lib/products";

/** Adds to cart; a small photo of the pouch arcs from the button into the cart. */
export default function AddToCart({ p, label = "Add to stash", className = "btn" }: { p: Product; label?: string; className?: string }) {
  const { add, setOpen } = useCart();
  const btn = useRef<HTMLButtonElement>(null);
  const onClick = () => {
    const cart = document.querySelector<HTMLElement>(".cart-btn");
    add({ handle: p.handle, name: p.name, price: p.price, image: p.photo.src, pos: p.photo.pos }, false);
    if (!cart || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(true); return; }
    const a = btn.current!.getBoundingClientRect(), b = cart.getBoundingClientRect();
    const fly = document.createElement("div");
    fly.className = "fly-photo";
    Object.assign(fly.style, { left: `${a.left + a.width / 2 - 36}px`, top: `${a.top + a.height / 2 - 48}px`, backgroundImage: `url(${p.photo.src})`, backgroundPosition: p.photo.pos });
    document.body.appendChild(fly);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    gsap.timeline({ onComplete: () => fly.remove() })
      .to(fly, { keyframes: { x: [0, dx * 0.4, dx], y: [0, Math.min(dy, 0) - 140, dy], easeEach: "sine.inOut" }, rotation: 18, scale: 0.18, duration: 0.85, ease: "power1.in" })
      .add(() => { gsap.fromTo(cart, { scale: 1 }, { scale: 1.14, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" }); })
      .add(() => setOpen(true), "+=0.3");
  };
  return <button ref={btn} className={className} onClick={onClick}>{label}</button>;
}

"use client";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useCart } from "@/lib/cart";
import type { Product } from "@/lib/products";
import { prefersReduced } from "@/lib/powder";
import { burst } from "./SprinkleLayer";

/** Adds to cart with a flourish: a pouch arcs from the page into the cart
 *  button, tumbling, and lands with a powder puff and a badge bounce. */
export default function AddToCart({ p, label = "Add to stash" }: { p: Product; label?: string }) {
  const { add, setOpen } = useCart();
  const btn = useRef<HTMLButtonElement>(null);
  const onClick = () => {
    const cart = document.querySelector<HTMLElement>(".cart-btn");
    add({ handle: p.handle, name: p.name, price: p.price, image: p.image }, false);
    if (!cart || prefersReduced()) { setOpen(true); return; }
    const src = btn.current!.closest("[data-card], .deck-section, .pdp")?.querySelector<HTMLElement>(`.pouch[data-handle="${p.handle}"] img`) ?? btn.current!;
    const a = src.getBoundingClientRect(), b = cart.getBoundingClientRect();
    const fly = document.createElement("img");
    fly.src = p.image; fly.className = "fly-pouch";
    const w = Math.min(a.width, 140), h = w * 1.5;
    Object.assign(fly.style, { width: `${w}px`, height: `${h}px`, left: `${a.left + a.width / 2 - w / 2}px`, top: `${a.top + a.height / 2 - h / 2}px` });
    document.body.appendChild(fly);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    gsap.timeline({ onComplete: () => fly.remove() })
      .to(fly, { keyframes: { x: [0, dx * 0.35, dx], y: [0, Math.min(dy, 0) - 160, dy], easeEach: "sine.inOut" }, rotation: 400, scale: 0.12, duration: 0.95, ease: "power1.in" })
      .add(() => {
        burst({ x: b.left + b.width / 2, y: b.top + b.height / 2, colors: p.powder, count: 70 });
        gsap.fromTo(cart, { scale: 1 }, { scale: 1.22, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" });
        gsap.fromTo(cart.querySelector("span"), { rotation: -30, scale: 1.8 }, { rotation: 0, scale: 1, duration: 0.6, ease: "elastic.out(1,0.4)" });
      })
      .add(() => setOpen(true), "+=0.35");
  };
  return <button ref={btn} className="btn" onClick={onClick}>{label}</button>;
}

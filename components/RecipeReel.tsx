"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import type { Product } from "@/lib/products";
import AddToCart from "./AddToCart";

type Ing = [src: string, label: string, protein: number];
type Recipe = {
  name: string; handle: string; flavour: string; pouch: string; tint: string; deep: string;
  line: string; ings: Ing[]; dish: string;
};

const T = { pouch: "/v3/tandoori-hero.webp", tint: "#F3DED4", deep: "#8E1F16" };
const P = { pouch: "/v3/peri-hero.webp", tint: "#F8E3D3", deep: "#B23E10" };
const C = { pouch: "/v3/cheese-hero.webp", tint: "#F9EFCC", deep: "#8A5E00" };
export const MIX_SERVING_PROTEIN = 8; // 8g protein per 10g serving

// Protein figures are approximate, per serving, from standard nutrition values.
const RECIPES: Recipe[] = [
  { name: "Tandoori Egg Bhurji", handle: "tandoori", flavour: "Tandoori", ...T, line: "Stir a serving in just before the eggs set.", ings: [["r-egg", "2 eggs", 12], ["g-onion", "½ red onion", 1], ["r-greenchilli", "Green chilli", 0], ["r-tomato", "1 tomato", 1]], dish: "/v3/d-bhurji.webp" },
  { name: "Peri Peri Fries", handle: "peri-peri", flavour: "Peri Peri", ...P, line: "Toss hot fries in a bowl with a serving. Shake. Done.", ings: [["g-potatoes", "150g potatoes", 3], ["r-garlic", "Garlic", 0], ["r-redchilli", "Dried chillies", 0], ["r-lemon", "Lemon", 0]], dish: "/v3/d-fries.webp" },
  { name: "Cheesy Masala Maggi", handle: "cheese", flavour: "Cheese", ...C, line: "Add it with the tastemaker. Nobody asks why it's better.", ings: [["g-noodles", "1 pack noodles", 6], ["g-cheese", "20g cheddar", 5], ["r-cherrytomato", "Cherry tomatoes", 1], ["r-greenchilli", "Green chilli", 0]], dish: "/v3/d-maggi.webp" },
  { name: "Peri Peri Greek Yogurt Dip", handle: "peri-peri", flavour: "Peri Peri", ...P, line: "Stir a serving into thick Greek yogurt. Serve with anything crunchy.", ings: [["g-curd", "150g Greek yogurt", 15], ["r-cucumber", "Cucumber", 1], ["g-mint", "Mint", 0], ["r-garlic", "Garlic", 0]], dish: "/v3/d-dip.webp" },
  { name: "Tandoori Paneer Tikka", handle: "tandoori", flavour: "Tandoori", ...T, line: "Into the marinade with the yogurt, then onto the grill.", ings: [["g-paneer", "100g paneer", 18], ["r-peppers", "Bell peppers", 1], ["g-onion", "Red onion", 1], ["r-lemon", "Lemon", 0]], dish: "/v3/d-paneer.webp" },
  { name: "Cheesy Avocado Toast", handle: "cheese", flavour: "Cheese", ...C, line: "Dust it over the avocado while the toast is hot.", ings: [["r-bread", "2 slices sourdough", 8], ["r-avocado", "½ avocado", 2], ["g-cheese", "15g cheddar", 4], ["r-cherrytomato", "Cherry tomatoes", 0]], dish: "/v3/d-toast.webp" },
  { name: "Tandoori Dal Tadka", handle: "tandoori", flavour: "Tandoori", ...T, line: "Into the tadka with the garlic. Same dal, stronger.", ings: [["r-lentils", "50g red lentils", 12], ["r-garlic", "Garlic", 0], ["r-tomato", "Tomato", 1], ["r-greenchilli", "Green chilli", 0]], dish: "/v3/d-dal.webp" },
];
const before = (r: Recipe) => r.ings.reduce((a, [, , g]) => a + g, 0);

const SEG = 10; // timeline units per recipe

/** One long pinned reel. For each recipe: ingredients on the left, the pouch on
 *  the right; scroll and they drift together, dissolve, and the finished dish
 *  opens out of the centre with its name. Then the next recipe slides in. */
export default function RecipeReel({ products }: { products: Product[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(() => {
    const reel = root.current!;
    const scenes = gsap.utils.toArray<HTMLElement>(".rc-scene", reel);
    const centre = (el: HTMLElement) => ({
      x: reel.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2),
      y: reel.clientHeight * 0.52 - (el.offsetTop + el.offsetHeight / 2),
    });
    gsap.set(scenes, { autoAlpha: (i: number) => (i ? 0 : 1) });
    gsap.set(reel, { backgroundColor: RECIPES[0].tint });

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: {
        trigger: reel, start: "top top", end: `+=${RECIPES.length * 130}%`, pin: true, scrub: 1.3, invalidateOnRefresh: true,
        onUpdate: (self) => setActive(Math.min(RECIPES.length - 1, Math.floor(self.progress * (RECIPES.length - 0.15)))),
      },
    });

    scenes.forEach((s, i) => {
      const base = i * SEG;
      const ings = gsap.utils.toArray<HTMLElement>(".rc-ing", s);
      const pouchBox = s.querySelector<HTMLElement>(".rc-pouch")!;
      const dish = s.querySelector<HTMLElement>(".rc-dish")!;
      const title = s.querySelectorAll(".rc-title .line > span");
      const meta = s.querySelectorAll(".rc-title .rc-fade");

      if (i > 0) {
        tl.set(s, { autoAlpha: 1 }, base - 1.4)
          .to(reel, { backgroundColor: RECIPES[i].tint, duration: 2 }, base - 1.4)
          .from(ings.map((e) => e.firstElementChild), { x: "-38vw", rotation: () => gsap.utils.random(-50, 50), opacity: 0, duration: 2.6, stagger: 0.25, ease: "power3.out" }, base - 1.2)
          .from(pouchBox.firstElementChild, { x: "34vw", rotation: 14, opacity: 0, duration: 2.6, ease: "power3.out" }, base - 1)
          .from(s.querySelectorAll(".rc-label, .rc-plus"), { opacity: 0, y: 20, duration: 1.4, stagger: 0.15 }, base - 0.4);
      }
      // merge: everything drifts to the centre and dissolves
      ings.forEach((e, k) => {
        tl.to(e.firstElementChild, { x: () => centre(e).x, y: () => centre(e).y, scale: 0.35, rotation: (k % 2 ? 1 : -1) * 40, opacity: 0, duration: 2.6 }, base + 3 + k * 0.12);
      });
      tl.to(pouchBox.firstElementChild, { x: () => centre(pouchBox).x, y: () => centre(pouchBox).y, scale: 0.4, rotation: -20, opacity: 0, duration: 2.6 }, base + 3.1)
        .to(s.querySelectorAll(".rc-label, .rc-plus"), { opacity: 0, duration: 1 }, base + 3)
        // the finished dish opens out of the centre
        .fromTo(dish, { clipPath: "circle(0% at 50% 52%)" }, { clipPath: "circle(78% at 50% 52%)", duration: 3.2 }, base + 3.9)
        .fromTo(dish.querySelector("img"), { scale: 1.3 }, { scale: 1, duration: 4.2, ease: "power2.out" }, base + 3.9)
        .fromTo(title, { yPercent: 110 }, { yPercent: 0, duration: 1.6, stagger: 0.18, ease: "power3.out" }, base + 5.6)
        .fromTo(meta, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.12 }, base + 6.2);
      const totalEl = s.querySelector<HTMLElement>(".rc-total-n");
      if (totalEl) {
        const b = Number(totalEl.dataset.before), t = Number(totalEl.dataset.total), c = { v: b };
        tl.fromTo(c, { v: b }, { v: t, duration: 1.6, ease: "power2.out", onUpdate: () => { totalEl.textContent = String(Math.round(c.v)); } }, base + 6.6);
      }
      if (i < scenes.length - 1) {
        tl.to(dish, { clipPath: "circle(0% at 50% 52%)", duration: 2.4, ease: "power2.in" }, base + 8.4)
          .to(s.querySelectorAll(".rc-title"), { opacity: 0, duration: 1 }, base + 8.4)
          .set(s, { autoAlpha: 0 }, base + SEG + 0.2);
      } else {
        tl.to({}, { duration: 1.5 });
      }
    });
  }, { scope: root });

  return (
    <section className="rc" ref={root} id="recipes">
      <ol className="rc-dots" aria-hidden>{RECIPES.map((r, i) => <li key={r.name} className={i === active ? "on" : ""} />)}</ol>
      {RECIPES.map((r, i) => {
        const p = products.find((x) => x.handle === r.handle)!;
        return (
          <div className="rc-scene" key={r.name} style={{ "--deep": r.deep } as React.CSSProperties}>
            <p className="rc-label rc-left">Recipe {String(i + 1).padStart(2, "0")} / {String(RECIPES.length).padStart(2, "0")} · Ingredients</p>
            {r.ings.map(([src, label, g], k) => (
              <div className={`rc-ing s${k + 1}`} key={src + k}>
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/v3/${src}.webp`} alt={label} draggable={false} />
                  <figcaption>{label}<small>{g ? `${g}g protein` : "flavour"}</small></figcaption>
                </figure>
              </div>
            ))}
            <span className="rc-plus" aria-hidden>+</span>
            <div className="rc-pouch">
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.pouch} alt={`MixChief ${r.flavour}`} draggable={false} />
                <figcaption>1 serving MixChief {r.flavour}<small>+{MIX_SERVING_PROTEIN}g protein</small></figcaption>
              </figure>
            </div>
            <div className="rc-dish">
              <Image src={r.dish} alt={r.name} fill sizes="100vw" style={{ objectFit: "cover" }} />
              <div className="rc-shade" />
              <div className="rc-title">
                <p className="eyebrow rc-fade">Recipe {String(i + 1).padStart(2, "0")} · made with {r.flavour}</p>
                <h3 className="xl">{r.name.split(" ").reduce<string[][]>((acc, w, n) => { (n % 2 ? acc[acc.length - 1] : acc[acc.length] = []).push(w); return acc; }, []).map((ws) => <span className="line" key={ws.join(" ")}><span>{ws.join(" ")}</span></span>)}</h3>
                <p className="lead rc-fade">{r.line}</p>
                <div className="rc-math rc-fade" aria-label={`About ${before(r)}g protein without MixChief, ${before(r) + MIX_SERVING_PROTEIN}g with it`}>
                  <span><small>Without</small>{before(r)}g</span>
                  <i>+</i>
                  <span><small>MixChief</small>{MIX_SERVING_PROTEIN}g</span>
                  <i>=</i>
                  <b><small>Protein per serving</small><strong><em className="rc-total-n" data-before={before(r)} data-total={before(r) + MIX_SERVING_PROTEIN}>{before(r) + MIX_SERVING_PROTEIN}</em>g</strong></b>
                </div>
                <div className="row rc-fade">
                  <AddToCart p={p} label={`Add ${r.flavour}`} className="btn cream sm" />
                  <span className="rc-note">Approx. per serving</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import type { Product } from "@/lib/products";
import AddToCart from "./AddToCart";

type Recipe = {
  name: string; handle: string; flavour: string; pouch: string; tint: string; deep: string;
  line: string; ings: [string, string][]; dish: string;
};

const T = { pouch: "/v3/tandoori-pouch.webp", tint: "#F3DED4", deep: "#8E1F16" };
const P = { pouch: "/v3/peri-pouch.webp", tint: "#F8E3D3", deep: "#B23E10" };
const C = { pouch: "/v3/cheese-pouch.webp", tint: "#F9EFCC", deep: "#8A5E00" };

const RECIPES: Recipe[] = [
  { name: "Tandoori Egg Bhurji", handle: "tandoori", flavour: "Tandoori", ...T, line: "Stir a spoonful in just before the eggs set.", ings: [["r-egg", "Eggs"], ["r-onion", "Red onion"], ["r-greenchilli", "Green chilli"], ["r-tomato", "Tomato"]], dish: "/v3/d-bhurji.webp" },
  { name: "Peri Peri Fries", handle: "peri-peri", flavour: "Peri Peri", ...P, line: "Toss hot fries in a bowl with a spoonful. Shake. Done.", ings: [["r-garlic", "Garlic"], ["r-redchilli", "Dried chillies"], ["r-lemon", "Lemon"], ["r-coriander", "Coriander"]], dish: "/v3/d-fries.webp" },
  { name: "Cheesy Masala Maggi", handle: "cheese", flavour: "Cheese", ...C, line: "Add it with the tastemaker. Nobody asks why it's better.", ings: [["r-cheese", "Cheese"], ["r-cherrytomato", "Cherry tomatoes"], ["r-greenchilli", "Green chilli"], ["r-coriander", "Coriander"]], dish: "/v3/d-maggi.webp" },
  { name: "Peri Peri Curd Dip", handle: "peri-peri", flavour: "Peri Peri", ...P, line: "Whisk into hung curd. Serve with anything crunchy.", ings: [["r-cucumber", "Cucumber"], ["r-garlic", "Garlic"], ["r-mint", "Herbs"], ["r-halfchilli", "Red chilli"]], dish: "/v3/d-dip.webp" },
  { name: "Tandoori Paneer Tikka", handle: "tandoori", flavour: "Tandoori", ...T, line: "Into the marinade with the curd, then onto the grill.", ings: [["r-peppers", "Bell peppers"], ["r-onion", "Red onion"], ["r-lemon", "Lemon"], ["r-coriander", "Coriander"]], dish: "/v3/d-paneer.webp" },
  { name: "Cheesy Avocado Toast", handle: "cheese", flavour: "Cheese", ...C, line: "Dust it over the avocado while the toast is hot.", ings: [["r-bread", "Sourdough"], ["r-avocado", "Avocado"], ["r-cherrytomato", "Cherry tomatoes"], ["r-halfchilli", "Chilli"]], dish: "/v3/d-toast.webp" },
  { name: "Tandoori Dal Tadka", handle: "tandoori", flavour: "Tandoori", ...T, line: "Into the tadka with the garlic. Same dal, stronger.", ings: [["r-lentils", "Red lentils"], ["r-garlic", "Garlic"], ["r-tomato", "Tomato"], ["r-greenchilli", "Green chilli"]], dish: "/v3/d-dal.webp" },
];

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
            {r.ings.map(([src, label], k) => (
              <div className={`rc-ing s${k + 1}`} key={src + k}>
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/v3/${src}.webp`} alt={label} draggable={false} />
                  <figcaption>{label}</figcaption>
                </figure>
              </div>
            ))}
            <span className="rc-plus" aria-hidden>+</span>
            <div className="rc-pouch">
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.pouch} alt={`MixChief ${r.flavour}`} draggable={false} />
                <figcaption>1 tsp MixChief {r.flavour}</figcaption>
              </figure>
            </div>
            <div className="rc-dish">
              <Image src={r.dish} alt={r.name} fill sizes="100vw" style={{ objectFit: "cover" }} />
              <div className="rc-shade" />
              <div className="rc-title">
                <p className="eyebrow rc-fade">Recipe {String(i + 1).padStart(2, "0")} · made with {r.flavour}</p>
                <h3 className="xl">{r.name.split(" ").reduce<string[][]>((acc, w, n) => { (n % 2 ? acc[acc.length - 1] : acc[acc.length] = []).push(w); return acc; }, []).map((ws) => <span className="line" key={ws.join(" ")}><span>{ws.join(" ")}</span></span>)}</h3>
                <p className="lead rc-fade">{r.line}</p>
                <div className="row rc-fade">
                  <span className="rc-chip">+8g protein per 10g</span>
                  <AddToCart p={p} label={`Add ${r.flavour}`} className="btn cream sm" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

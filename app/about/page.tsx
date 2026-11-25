import Image from "next/image";
import CautionTape from "@/components/CautionTape";

export const metadata = { title: "Meet the Chief | MixChief" };
const values = [
  ["Taste first", "If it doesn't make the food better, it doesn't ship."],
  ["Sneaky simple", "Sprinkle, mix, done. Nothing to learn."],
  ["Honest labels", "Clear claims. 8g protein per 10g serving, said plainly."],
  ["Plant-powered", "Made with pea protein isolate."],
  ["Playful always", "Mischief is how we talk, never how we treat people."],
  ["Real kitchens", "Built for dal and sabzi, not lab benches."],
];

export default function About() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Brand story</p>
            <h1 className="head">Protein, but make it sneaky.</h1>
            <p className="lead">Most of us know we should eat more protein. Very few of us want another shake, another tub, or another routine. Indian meals are big on flavour, light on protein.</p>
            <p className="lead">So we had a slightly mischievous idea: what if protein could hide inside the food you already love? No shakes. No new habits. Just your food, a little stronger.</p>
          </div>
          <Image className="hero-chief" src="/img/logo.jpg" alt="The Chief" width={560} height={560} />
        </div>
      </section>
      <CautionTape />
      <section className="wrap how">
        <p className="eyebrow">What we stand for</p>
        <h2 className="head">The rules of mischief</h2>
        <div className="values">{values.map(([t, d]) => <div key={t} className="value"><h3 className="head">{t}</h3><p>{d}</p></div>)}</div>
      </section>
    </>
  );
}

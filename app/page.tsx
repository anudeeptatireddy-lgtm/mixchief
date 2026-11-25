import { getProducts } from "@/lib/products";
import CautionTape from "@/components/CautionTape";
import Hero from "@/components/Hero";
import FlavourDeck from "@/components/FlavourDeck";
import PourScene from "@/components/PourScene";
import FoodsMarquee from "@/components/FoodsMarquee";
import ChiefSprinkle from "@/components/ChiefSprinkle";
import ProductCard from "@/components/ProductCard";

const steps = [
  { n: "01", t: "Sprinkle", d: "A pinch on your dal, sabzi, eggs or noodles." },
  { n: "02", t: "Mix", d: "It disappears into the food. No lumps, no shaker." },
  { n: "03", t: "Take the credit", d: "Same khana. Extra gains. Nobody has to know." },
];

export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <Hero products={products} />
      <CautionTape />
      <FlavourDeck products={products} />
      <PourScene products={products} />

      <section className="how wrap" id="how">
        <div className="how-head">
          <div>
            <p className="eyebrow" data-reveal>How it works</p>
            <h2 className="head" data-reveal>Just sprinkle. We&apos;ll handle the rest.</h2>
            <p className="lead" data-reveal>Meet the Chief: part bandit, part jester, full-time protein smuggler. Hover him. He can&apos;t help himself.</p>
          </div>
          <ChiefSprinkle />
        </div>
        <div className="steps">
          {steps.map((s) => (
            <div key={s.n} className="step" data-reveal="card"><span>{s.n}</span><h3 className="head">{s.t}</h3><p>{s.d}</p></div>
          ))}
        </div>
        <div className="claims" data-reveal>
          <div><b className="display">8g</b><span>Protein<br /><small>per 10g serving</small></span></div>
          <i />
          <div><span className="pea" aria-hidden>●●●</span><span>Made with<br /><b>Pea protein isolate</b></span></div>
        </div>
      </section>

      <FoodsMarquee />

      <section className="wrap shop-teaser">
        <p className="eyebrow" data-reveal>The lineup</p>
        <h2 className="head" data-reveal>One family, three flavours</h2>
        <div className="grid">{products.map((p) => <ProductCard key={p.handle} p={p} />)}</div>
      </section>
    </>
  );
}

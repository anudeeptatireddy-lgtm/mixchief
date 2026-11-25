import { getProducts } from "@/lib/products";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Statement from "@/components/Statement";
import FlavourStack from "@/components/FlavourStack";
import Proof from "@/components/Proof";
import Sneak from "@/components/Sneak";
import ProductCard from "@/components/ProductCard";

const ticker = ["8g protein per 10g serving", "Pea protein isolate", "No shakers", "Same khana, extra gains", "Just sprinkle"];

export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <Hero />
      <Marquee items={ticker} />
      <Statement />
      <FlavourStack products={products} />
      <Proof />
      <Sneak />
      <section className="wrap shop-teaser" id="shop">
        <p className="eyebrow">Shop</p>
        <h2 className="xl">Pick your pouch</h2>
        <div className="grid">{products.map((p) => <ProductCard key={p.handle} p={p} />)}</div>
      </section>
    </>
  );
}

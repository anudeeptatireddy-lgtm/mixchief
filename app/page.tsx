import { getProducts } from "@/lib/products";
import SodaHero from "@/components/SodaHero";
import UsesScroll from "@/components/UsesScroll";
import Marquee from "@/components/Marquee";
import ProductCard from "@/components/ProductCard";

const ticker = ["8g protein per 10g serving", "Pea protein isolate", "Dips", "Chips", "Eggs", "Maggi", "Paratha", "No shakers"];

export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <SodaHero products={products} />
      <Marquee items={ticker} />
      <UsesScroll />
      <section className="wrap shop-teaser" id="shop">
        <p className="eyebrow">Shop</p>
        <h2 className="xl">Pick your pouch</h2>
        <div className="grid">{products.map((p) => <ProductCard key={p.handle} p={p} />)}</div>
      </section>
    </>
  );
}

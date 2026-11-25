import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProducts, formatPrice } from "@/lib/products";
import AddToCart from "@/components/AddToCart";
import ProductGallery from "@/components/ProductGallery";

export async function generateStaticParams() { return (await getProducts()).map((p) => ({ handle: p.handle })); }

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const p = await getProduct(handle);
  if (!p) notFound();
  return (
    <section className="pdp" style={{ background: p.color, color: p.ink }}>
      <div className="wrap pdp-grid">
        <ProductGallery photos={p.gallery} />
        <div className="pdp-info">
          <Link href="/shop" className="back">← All flavours</Link>
          <h1 className="xl">{p.name}</h1>
          <p className="lead">{p.description}</p>
          <table className="facts">
            <tbody>
              <tr><th colSpan={2}>Per 10g serving</th></tr>
              <tr><td>Protein</td><td>8 g</td></tr>
              <tr><td>Protein source</td><td>Pea protein isolate</td></tr>
              <tr><td>Net weight</td><td>{p.weight}</td></tr>
            </tbody>
          </table>
          <div className="heat" aria-label={`Heat ${p.heat} of 5`}>Heat {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= p.heat ? "on" : ""} />)}</div>
          <h3 className="xl sm">Sneak it into</h3>
          <ul className="chips">{p.tryOn.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="price"><b>{formatPrice(p.price)}</b> · Net wt. {p.weight}</p>
          <AddToCart p={p} />
        </div>
      </div>
    </section>
  );
}

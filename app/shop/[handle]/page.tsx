import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProducts, formatPrice } from "@/lib/products";
import MischiefMeter from "@/components/MischiefMeter";
import AddToCart from "@/components/AddToCart";
import PdpPouch from "@/components/PdpPouch";

export async function generateStaticParams() { return (await getProducts()).map((p) => ({ handle: p.handle })); }

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const p = await getProduct(handle);
  if (!p) notFound();
  return (
    <section className="pdp" style={{ background: p.bg, color: p.ink }}>
      <div className="wrap picker-grid">
        <PdpPouch p={p} />
        <div>
          <Link href="/shop" className="back">← All flavours</Link>
          <h1 className="display big">{p.name}</h1>
          <p className="lead">{p.description}</p>
          <div className="claims small">
            <div><b className="display">8g</b><span>Protein<br /><small>per 10g serving</small></span></div>
            <i /><div><span>Made with<br /><b>Pea protein isolate</b></span></div>
          </div>
          <MischiefMeter level={p.meter} dark={p.ink !== "#101A3D"} size={170} />
          <h3 className="head">Sneak it into</h3>
          <ul className="chips">{p.tryOn.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="price"><b>{formatPrice(p.price)}</b> · Net wt. {p.weight}</p>
          <AddToCart p={p} />
        </div>
      </div>
    </section>
  );
}

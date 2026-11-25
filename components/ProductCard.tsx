import Link from "next/link";
import { formatPrice, type Product } from "@/lib/products";
import MischiefMeter from "./MischiefMeter";
import AddToCart from "./AddToCart";
import TiltPouch from "./TiltPouch";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <article className="card" style={{ background: p.bg, color: p.ink }} data-card data-reveal="card">
      <Link href={`/shop/${p.handle}`} className="card-img" aria-label={`${p.name} details`}>
        <TiltPouch p={p} width={200} />
      </Link>
      <div className="card-body">
        <h3 className="display">{p.name}</h3>
        <p>{p.tagline}</p>
        <MischiefMeter level={p.meter} dark={p.ink !== "#101A3D"} size={110} />
        <div className="row">
          <b>{formatPrice(p.price)}</b>
          <AddToCart p={p} label="Add" />
        </div>
      </div>
    </article>
  );
}

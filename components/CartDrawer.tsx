"use client";
import Image from "next/image";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";

export default function CartDrawer() {
  const { open, setOpen, lines, setQty, total } = useCart();
  return (
    <>
      <div className={`scrim ${open ? "on" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "on" : ""}`} aria-hidden={!open} aria-label="Cart">
        <div className="drawer-head">
          <h2>Your stash</h2>
          <button onClick={() => setOpen(false)} aria-label="Close cart">✕</button>
        </div>
        {lines.length === 0 ? (
          <p className="empty">Nothing here yet. The Chief is disappointed. Slightly.</p>
        ) : (
          <ul>
            {lines.map((l) => (
              <li key={l.handle}>
                <Image src={l.image} alt="" width={64} height={96} />
                <div>
                  <strong>{l.name}</strong>
                  <span>{formatPrice(l.price)} · 200g</span>
                  <div className="qty">
                    <button onClick={() => setQty(l.handle, l.qty - 1)} aria-label="Less">−</button>
                    <b>{l.qty}</b>
                    <button onClick={() => setQty(l.handle, l.qty + 1)} aria-label="More">+</button>
                  </div>
                </div>
                <em>{formatPrice(l.price * l.qty)}</em>
              </li>
            ))}
          </ul>
        )}
        <div className="drawer-foot">
          <div className="row"><span>Total</span><b>{formatPrice(total)}</b></div>
          <button className="btn" disabled={lines.length === 0} onClick={() => alert("Checkout connects to Shopify in the final step.")}>
            Checkout
          </button>
        </div>
      </aside>
    </>
  );
}

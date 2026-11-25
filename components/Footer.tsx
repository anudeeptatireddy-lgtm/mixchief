import Link from "next/link";
import CautionTape from "./CautionTape";

export default function Footer() {
  return (
    <footer className="site-footer">
      <CautionTape tilt={-1.4} />
      <div className="foot-big" aria-hidden>Caught adding protein <em>again.</em></div>
      <div className="foot-grid wrap">
        <div><h3>MixChief</h3><p>Savory protein powder. Sprinkle, mix, done. Made with pea protein isolate.</p></div>
        <div><h4>Shop</h4><Link href="/shop/tandoori">Tandoori</Link><Link href="/shop/peri-peri">Peri Peri</Link><Link href="/shop/cheese">Cheese</Link></div>
        <div><h4>Chief HQ</h4><Link href="/about">Our story</Link><Link href="/#how">How it works</Link><Link href="/?tape">Replay the tape</Link></div>
      </div>
      <p className="fine">© 2026 MixChief. Same khana. Extra gains.</p>
    </footer>
  );
}

import type { CSSProperties } from "react";
import type { Product } from "@/lib/products";

/** A 3D pouch: front art, back-of-pack, thickness on the sides, pillow shading and a moving sheen. */
export default function Pouch({ p, width = 240, className = "", eager = false }: { p: Product; width?: number; className?: string; eager?: boolean }) {
  const style = { "--pw": `${width}px`, "--pbg": p.bg, "--pdeep": p.bgDeep, "--pink": p.ink } as CSSProperties;
  return (
    <div className={`pouch ${className}`} style={style} data-handle={p.handle}>
      <div className="pouch-body">
        <div className="pouch-face pouch-front">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt={`${p.name} MixChief savory protein powder pouch`} draggable={false} loading={eager ? "eager" : "lazy"} />
          <i className="pouch-crimp" />
          <i className="pouch-notch" />
          <i className="pouch-shade" />
          <i className="pouch-sheen" />
          <i className="pouch-dim" />
          <span className="pouch-spout" />
        </div>
        <div className="pouch-face pouch-back" aria-hidden>
          <div className="pb">
            <b className="pb-title">{p.name}</b>
            <span className="pb-sub">Savory protein powder</span>
            <table>
              <tbody>
                <tr><th colSpan={2}>Per 10g serving</th></tr>
                <tr><td>Protein</td><td>8g</td></tr>
                <tr><td>Protein source</td><td>Pea protein isolate</td></tr>
                <tr><td>Net wt.</td><td>{p.weight}</td></tr>
              </tbody>
            </table>
            <p className="pb-how">Just sprinkle. We&apos;ll handle the rest.</p>
            <p className="pb-tape">Caught adding protein <em>again.</em></p>
          </div>
          <i className="pouch-crimp" />
          <i className="pouch-shade" />
          <i className="pouch-sheen" />
          <i className="pouch-dim" />
        </div>
        <i className="pouch-side l" />
        <i className="pouch-side r" />
      </div>
    </div>
  );
}

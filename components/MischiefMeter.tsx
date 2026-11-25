// Mischief Meter: flavour-intensity gauge with a bandit mask at the pivot.
export default function MischiefMeter({ level, dark = true, size = 150 }: { level: number; dark?: boolean; size?: number }) {
  const ink = dark ? "#FFF8EC" : "#101A3D";
  const segs = ["#FFD23F", "#F7A81B", "#E07A1F", "#E1481F", "#E11D2E"];
  const angle = -90 + ((level - 0.5) / 5) * 180;
  const arc = (i: number) => {
    const a0 = Math.PI + (i / 5) * Math.PI, a1 = Math.PI + ((i + 1) / 5) * Math.PI;
    const p = (a: number, r: number) => `${(60 + r * Math.cos(a)).toFixed(2)},${(60 + r * Math.sin(a)).toFixed(2)}`;
    return `M${p(a0, 50)} A50,50 0 0 1 ${p(a1, 50)} L${p(a1, 30)} A30,30 0 0 0 ${p(a0, 30)} Z`;
  };
  return (
    <figure className="meter" style={{ width: size }}>
      <svg viewBox="0 0 120 68" role="img" aria-label={`Mischief Meter ${level} out of 5`}>
        {segs.map((c, i) => <path key={i} d={arc(i)} fill={c} stroke="#101A3D" strokeWidth="1.5" opacity={i < level ? 1 : 0.35} />)}
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "60px 60px", transition: "transform .9s cubic-bezier(.34,1.56,.64,1)" }}>
          <path d="M60 60 L57 22 L60 14 L63 22 Z" fill={ink} stroke="#101A3D" strokeWidth="1.5" />
        </g>
        <circle cx="60" cy="60" r="9" fill="#101A3D" />
        <path d="M52 59c3-4 5-3 8-1 3-2 5-3 8 1-2 3-5 3-8 1-3 2-6 2-8-1z" fill={ink} />
      </svg>
      <figcaption style={{ color: ink }}>Mischief Meter</figcaption>
    </figure>
  );
}

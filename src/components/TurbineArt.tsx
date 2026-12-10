/** Original hero illustration: a bladed turbine disc drawn as an engineering sheet, with the callouts a buyer should send. */
export function TurbineArt() {
  const N = 40, cx = 300, cy = 270;
  const blades = Array.from({ length: N }, (_, i) => (i * 360) / N);
  const callouts = [
    { x: 92, y: 74, tx: 20, ty: 52, label: "Part number", sub: "incl. dash / suffix", ax: 236, ay: 140 },
    { x: 520, y: 128, tx: 440, ty: 106, label: "Stage / position", sub: "or IPC figure & item", ax: 384, ay: 170 },
    { x: 520, y: 450, tx: 424, ty: 468, label: "Engine model", sub: "series and serial no.", ax: 396, ay: 380 },
    { x: 80, y: 450, tx: 14, ty: 468, label: "Drawing revision", sub: "if known", ax: 222, ay: 392 },
  ];
  return (
    <svg viewBox="0 0 600 520" role="img" aria-label="Technical sheet of a bladed turbine disc with callouts for part number, stage, engine model and drawing revision" className="h-auto w-full">
      <defs>
        <pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fff" strokeOpacity=".07" /></pattern>
      </defs>
      <rect width="600" height="520" fill="#141619" />
      <rect width="600" height="520" fill="url(#g)" />
      <rect x="6" y="6" width="588" height="508" fill="none" stroke="#f97316" strokeOpacity=".5" />
      <g className="spin-slow" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        {blades.map((a) => (
          <path key={a} transform={`rotate(${a} ${cx} ${cy})`} d={`M${cx - 6.5} ${cy - 118} Q${cx - 10} ${cy - 164} ${cx - 3} ${cy - 196} L${cx + 4.5} ${cy - 196} Q${cx + 10} ${cy - 160} ${cx + 6.5} ${cy - 118} Z`} fill="#fb923c" fillOpacity=".88" />
        ))}
      </g>
      {[118, 96, 62, 26].map((r, i) => (
        <circle key={r} cx={cx} cy={cy} r={r} fill={i % 2 ? "#141619" : "#1f2329"} stroke="#f97316" strokeOpacity=".75" />
      ))}
      <circle cx={cx} cy={cy} r="8" fill="#fbbf24" />
      <path d={`M${cx - 200} ${cy} H${cx + 200} M${cx} ${cy - 215} V${cy + 215}`} stroke="#fbbf24" strokeOpacity=".4" strokeDasharray="10 4 2 4" />
      {callouts.map((c) => (
        <g key={c.label}>
          <path d={`M${c.ax} ${c.ay} L${c.x} ${c.y} H${c.x < cx ? c.tx + 140 : c.tx}`} fill="none" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx={c.ax} cy={c.ay} r="3.2" fill="#fbbf24" />
          <text x={c.tx} y={c.ty} fill="#fff" fontSize="15" fontWeight="600" fontFamily="var(--font-display)">{c.label}</text>
          <text x={c.tx} y={c.ty + 17} fill="#d1d5db" fontSize="12" fontFamily="var(--font-mono)">{c.sub}</text>
        </g>
      ))}
      <g fontFamily="var(--font-mono)" fontSize="11" fill="#d1d5db">
        <text x="20" y="504">Turbospare · illustrative sheet, not to scale</text>
      </g>
    </svg>
  );
}

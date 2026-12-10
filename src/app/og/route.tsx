import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export function GET(req: Request) {
  const t = (new URL(req.url).searchParams.get("t") || "Aircraft & Turbine Spare Parts").slice(0, 90);
  const spokes = Array.from({ length: 36 }, (_, i) => i * 10);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#FFF7ED", color: "#292524", padding: 64, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700 }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>
            <span style={{ color: "#44403C" }}>Turbo</span>
            <span style={{ color: "#EA580C" }}>Spare</span>
          </div>
          <div style={{ display: "flex", fontSize: t.length > 55 ? 52 : 64, fontWeight: 700, lineHeight: 1.1 }}>{t}</div>
          <div style={{ display: "flex", fontSize: 26, color: "#6B625C" }}>Request a quote · Houston, Texas</div>
        </div>
        <div style={{ display: "flex", position: "absolute", right: -60, top: 115, width: 400, height: 400 }}>
          {spokes.map((a) => (
            <div key={a} style={{ position: "absolute", left: 196, top: 0, width: 8, height: 200, background: "#EA580C", opacity: 0.85, transform: `rotate(${a}deg)`, transformOrigin: "4px 200px" }} />
          ))}
          <div style={{ position: "absolute", left: 100, top: 100, width: 200, height: 200, borderRadius: 100, background: "#FFFFFF", border: "3px solid #EA580C" }} />
          <div style={{ position: "absolute", left: 196, top: 196, width: 8, height: 8, borderRadius: 4, background: "#F59E0B" }} />
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } },
  );
}

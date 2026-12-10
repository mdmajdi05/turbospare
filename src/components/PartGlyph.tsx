import type { Glyph } from "@/lib/types";

/** Neutral line illustrations by part family. They are generic diagrams, not photographs of a specific part. */
export function PartGlyph({ glyph, className = "size-full" }: { glyph: Glyph; className?: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden {...s}>
      {glyph === "blade" && (<><path d="M34 70 L34 56 Q30 40 38 12 Q50 22 50 44 L46 56 L46 70 Z" /><path d="M34 56 H46 M30 70 H50" /><path d="M42 16 Q44 34 40 52" opacity=".5" /></>)}
      {glyph === "ring" && (<><circle cx="40" cy="40" r="26" /><circle cx="40" cy="40" r="16" /><path d="M40 14 V24 M40 56 V66 M14 40 H24 M56 40 H66" opacity=".5" /></>)}
      {glyph === "valve" && (<><path d="M12 48 H68 M26 48 V34 H54 V48 M40 34 V18 M32 18 H48" /><circle cx="40" cy="56" r="8" /><path d="M16 48 V62 M64 48 V62" /></>)}
      {glyph === "cylinder" && (<><ellipse cx="40" cy="22" rx="20" ry="7" /><path d="M20 22 V56 Q20 63 40 63 Q60 63 60 56 V22" /><path d="M20 38 Q20 45 40 45 Q60 45 60 38" opacity=".5" /><path d="M60 40 H72 M8 40 H20" /></>)}
      {glyph === "board" && (<><rect x="12" y="18" width="56" height="44" rx="2" /><rect x="22" y="28" width="16" height="12" /><path d="M46 30 H58 M46 38 H58 M22 50 H58" /><path d="M18 62 V70 M30 62 V70 M42 62 V70 M54 62 V70" opacity=".5" /></>)}
      {glyph === "plate" && (<><path d="M10 26 L48 18 L70 30 L70 54 L32 62 L10 50 Z" /><circle cx="24" cy="40" r="4" /><circle cx="54" cy="38" r="4" /><path d="M10 26 L32 38 L70 30 M32 38 V62" opacity=".5" /></>)}
    </svg>
  );
}

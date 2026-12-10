const PALETTES = [
  {
    bg: "from-[#FFF3E8] via-[#FFF9F5] to-[#FFE2CC]",
    tile: "border-[#FDBA74] bg-white text-[#C2410C]",
    badge: "border-[#FDBA74] text-[#9A3412]",
  },
  {
    bg: "from-[#FEF8E6] via-[#FFFDF7] to-[#FDE8B4]",
    tile: "border-[#FCD34D] bg-white text-[#B45309]",
    badge: "border-[#FCD34D] text-[#92400E]",
  },
  {
    bg: "from-[#FFF0F1] via-[#FFF9FA] to-[#FFD8DC]",
    tile: "border-[#FDA4AF] bg-white text-[#BE123C]",
    badge: "border-[#FDA4AF] text-[#9F1239]",
  },
  {
    bg: "from-[#F6F2FF] via-[#FAF8FF] to-[#E6DCFF]",
    tile: "border-[#C4B5FD] bg-white text-[#6D28D9]",
    badge: "border-[#C4B5FD] text-[#5B21B6]",
  },
  {
    bg: "from-[#FDF2F8] via-[#FEF8FB] to-[#FAD8EB]",
    tile: "border-[#F9A8D4] bg-white text-[#BE185D]",
    badge: "border-[#F9A8D4] text-[#9D174D]",
  },
  {
    bg: "from-[#F4F5F7] via-[#FAFBFD] to-[#E4E7EC]",
    tile: "border-[#CBD5E1] bg-white text-[#334155]",
    badge: "border-[#CBD5E1] text-[#1E293B]",
  },
  {
    bg: "from-[#FFF5EB] via-[#FFFAF5] to-[#FCE0C2]",
    tile: "border-[#FDBA74] bg-white text-[#D97706]",
    badge: "border-[#FDBA74] text-[#B45309]",
  },
];

export function getCategoryCardStyle(index: number) {
  return PALETTES[index % PALETTES.length];
}

import { NextResponse } from "next/server";
import { queryProducts } from "@/lib/data";
import { toListItem } from "@/lib/product-view";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const limit = Math.min(Math.max(Number(sp.get("limit")) || 24, 1), 120);
  const rawSort = sp.get("sort");
  const sort = rawSort === "pn-asc" || rawSort === "pn-desc" ? rawSort : "relevance";
  const { total, items } = queryProducts({
    category: sp.get("category") || undefined,
    type: sp.get("type") || undefined,
    brand: sp.get("brand") || undefined,
    q: (sp.get("q") || "").slice(0, 80),
    sort,
    limit,
  });
  return NextResponse.json(
    { total, items: items.map(toListItem) },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } },
  );
}

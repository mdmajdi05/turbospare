import { indexXml } from "@/lib/sitemap";

export const revalidate = 3600;

export function GET() {
  return new Response(indexXml(), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}

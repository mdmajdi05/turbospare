import { pageEntries, productChunkCount, productEntries, urlsetXml } from "@/lib/sitemap";

export const revalidate = 3600;
export const dynamicParams = true;
export const generateStaticParams = () => [{ name: "pages.xml" }, ...Array.from({ length: productChunkCount() }, (_, i) => ({ name: `products-${i + 1}.xml` }))];

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  let entries;
  if (name === "pages.xml") entries = pageEntries();
  else {
    const m = /^products-(\d+)\.xml$/.exec(name);
    const n = m ? Number(m[1]) : 0;
    if (!n || n > productChunkCount()) return new Response("Not found", { status: 404 });
    entries = productEntries(n);
  }
  return new Response(urlsetXml(entries), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}

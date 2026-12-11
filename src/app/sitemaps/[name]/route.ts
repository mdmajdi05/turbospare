import { pageEntries, productChunkCount, productEntries, urlsetXml } from "@/lib/sitemap";

export const dynamic = "force-static"; // prerender everything at build time
export const dynamicParams = false;    // unknown names -> instant 404, no on-demand generation
// No `revalidate`: files stay static until the next deploy, so no hourly regeneration

const CHUNKS = productChunkCount(); // computed once per module load, not per request

export const generateStaticParams = () => [
  { name: "pages.xml" },
  ...Array.from({ length: CHUNKS }, (_, i) => ({ name: `products-${i + 1}.xml` })),
];

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  let entries;

  if (name === "pages.xml") {
    entries = pageEntries();
  } else {
    const m = /^products-(\d+)\.xml$/.exec(name);
    const n = m ? Number(m[1]) : 0;
    if (!n || n > CHUNKS) return new Response("Not found", { status: 404 });
    entries = productEntries(n);
  }

  return new Response(urlsetXml(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}
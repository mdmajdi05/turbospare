import { generateSitemaps, renderUrlset, routesForChunk } from '@/lib/sitemap';

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () =>
  generateSitemaps().map(({ id }) => ({ id: `${id}.xml` }));

/**
 * Serves one sitemap chunk: `/sitemaps/0.xml` holds the non-product routes,
 * `/sitemaps/1.xml` … `/sitemaps/N.xml` hold product URLs.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id: rawId } = await params;

  const match = /^(\d+)(?:\.xml)?$/i.exec(rawId);
  if (!match) return new Response('Not Found', { status: 404 });

  const id = Number(match[1]);
  if (!generateSitemaps().some((chunk) => chunk.id === id)) {
    return new Response('Not Found', { status: 404 });
  }

  return new Response(renderUrlset(routesForChunk(id)), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
    },
  });
}
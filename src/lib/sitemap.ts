import "server-only";
import { abs } from "./site";
import { getBrands, getCategories, getCategoryUpdatedAt, getIndustries, getPlatforms, getPosts, getProductCount, siteLastModified } from "./catalog";
import { getProductsPage } from "./data";
import { productPath } from "./product-view";

/** XML sitemap protocol limit is 50,000 URLs / 50 MB per file. Default 10,000 per chunk; override with SITEMAP_CHUNK. */
export const SITEMAP_CHUNK = Math.min(Math.max(Number(process.env.SITEMAP_CHUNK) || 10000, 1), 50000);
export const HTML_SITEMAP_PAGE_SIZE = 500;

export type Entry = { loc: string; lastmod: string; changefreq?: string; priority?: string };

export function pageEntries(): Entry[] {
  const site = siteLastModified();
  const e: Entry[] = [];
  const add = (path: string, lastmod = site, priority = "0.6") => e.push({ loc: abs(path), lastmod, priority });
  add("/", site, "1.0");
  for (const p of ["/about", "/products", "/categories", "/brands", "/industries", "/federal-supply-groups", "/quality-compliance", "/contact", "/request-a-quote", "/blog", "/faq", "/sitemap"]) add(p, site, "0.8");
  for (const c of getCategories()) add(`/products/${c.slug}`, getCategoryUpdatedAt(c.slug), "0.9");
  getPlatforms().forEach((p) => add(`/categories/${p.slug}`));
  getBrands().forEach((b) => add(`/brands/${b.slug}`));
  getIndustries().forEach((i) => add(`/industries/${i.slug}`));
  getPosts().forEach((p) => add(`/blog/${p.slug}`, new Date(p.updatedAt).toISOString(), "0.7"));
  return e;
}

/** Number of product chunks (ids 1..N). Memoized so per-request id validation stays cheap. */
let cachedChunkCount: number | null = null;
export const productChunkCount = () =>
  (cachedChunkCount ??= Math.max(1, Math.ceil(getProductCount() / SITEMAP_CHUNK)));

/** Chunk ids: 0 = non-product routes, 1..N = product chunks. */
export const generateSitemaps = (): { id: number }[] =>
  Array.from({ length: productChunkCount() + 1 }, (_, id) => ({ id }));

export function productEntries(chunk: number): Entry[] {
  return getProductsPage((chunk - 1) * SITEMAP_CHUNK, SITEMAP_CHUNK)
    .map((p) => ({ loc: abs(productPath(p)), lastmod: p.updatedAt, priority: "0.5" }));
}

/** Entries for one chunk id: 0 = pages, 1..N = products. */
export const routesForChunk = (id: number): Entry[] => (id === 0 ? pageEntries() : productEntries(id));

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const renderUrlset = (entries: Entry[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries
    .map((x) => `  <url><loc>${esc(x.loc)}</loc><lastmod>${x.lastmod}</lastmod></url>`).join("\n")}\n</urlset>\n`;

export function indexXml() {
  const last = siteLastModified();
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${generateSitemaps()
    .map(({ id }) => `  <sitemap><loc>${esc(abs(`/sitemaps/${id}.xml`))}</loc><lastmod>${last}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>\n`;
}
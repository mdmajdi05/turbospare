import "server-only";
import { abs } from "./site";
import { getAllProducts, getBrands, getCategories, getIndustries, getPlatforms, getPosts, latestUpdate, getProductsByCategory, siteLastModified } from "./data";
import { productPath } from "./product-view";

/** XML sitemap protocol limit is 50,000 URLs / 50 MB per file. Keep a safety margin; override with SITEMAP_CHUNK. */
export const SITEMAP_CHUNK = Math.min(Math.max(Number(process.env.SITEMAP_CHUNK) || 40000, 1), 50000);
export const HTML_SITEMAP_PAGE_SIZE = 500;

export type Entry = { loc: string; lastmod: string; changefreq?: string; priority?: string };

export function pageEntries(): Entry[] {
  const site = siteLastModified();
  const e: Entry[] = [];
  const add = (path: string, lastmod = site, priority = "0.6") => e.push({ loc: abs(path), lastmod, priority });
  add("/", site, "1.0");
  for (const p of ["/about", "/products", "/engine-platforms", "/brands", "/industries", "/federal-supply-groups", "/quality-compliance", "/contact", "/request-a-quote", "/blog", "/faq", "/sitemap"]) add(p, site, "0.8");
  for (const c of getCategories()) add(`/products/${c.slug}`, latestUpdate(getProductsByCategory(c.slug)), "0.9");
  getPlatforms().forEach((p) => add(`/engine-platforms/${p.slug}`));
  getBrands().forEach((b) => add(`/brands/${b.slug}`));
  getIndustries().forEach((i) => add(`/industries/${i.slug}`));
  getPosts().forEach((p) => add(`/blog/${p.slug}`, new Date(p.updatedAt).toISOString(), "0.7"));
  return e;
}

export const productChunkCount = () => Math.max(1, Math.ceil(getAllProducts().length / SITEMAP_CHUNK));

export function productEntries(chunk: number): Entry[] {
  return getAllProducts().slice((chunk - 1) * SITEMAP_CHUNK, chunk * SITEMAP_CHUNK).map((p) => ({ loc: abs(productPath(p)), lastmod: p.updatedAt, priority: "0.5" }));
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const urlsetXml = (entries: Entry[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map((x) => `  <url><loc>${esc(x.loc)}</loc><lastmod>${x.lastmod}</lastmod></url>`).join("\n")}\n</urlset>\n`;

export function indexXml() {
  const last = siteLastModified();
  const files = ["pages.xml", ...Array.from({ length: productChunkCount() }, (_, i) => `products-${i + 1}.xml`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files
    .map((f) => `  <sitemap><loc>${abs(`/sitemaps/${f}`)}</loc><lastmod>${last}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>\n`;
}

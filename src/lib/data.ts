import "server-only";
import { shardLoaders, slugIndexLoaders } from "./product-shards";
import {
  manifest, manifestFacets, parseCategoryList, countProducts,
  type FacetCount,
} from "./catalog";
import type { Product } from "./types";

/**
 * Data access layer.
 *
 * Light getters (categories, brands, platforms, blog, counts) live in ./catalog and are re-exported
 * here so existing imports keep working. Pages on hot paths should import ./catalog directly so they
 * do not pull the product shards into their bundle.
 *
 * Products are stored as 1,000-row shards (see scripts/shard-products.mjs) and loaded lazily, one
 * shard at a time, so a cold server function never parses the whole 56k-row catalogue. To move to a
 * database or search service, replace the bodies of the product functions and keep the signatures.
 */
export * from "./catalog";

const SHARD = manifest.shardSize;
const shardCache = new Map<string, Product[]>();
const slugIndexCache = new Map<string, string[]>();

function loadShard(category: string, n: number): Product[] {
  const key = `${category}-${n}`;
  let rows = shardCache.get(key);
  if (!rows) {
    const load = shardLoaders[key];
    rows = load ? load() : [];
    shardCache.set(key, rows);
  }
  return rows;
}

function slugIndex(category: string): string[] {
  let idx = slugIndexCache.get(category);
  if (!idx) {
    const load = slugIndexLoaders[category];
    idx = load ? load() : [];
    slugIndexCache.set(category, idx);
  }
  return idx;
}

const shardCount = (category: string) => manifest.categories[category]?.shards ?? 0;

/** Every product of one category (loads all of its shards). Prefer getProductsPage for paging. */
export function getProductsByCategory(slug: string): Product[] {
  const out: Product[] = [];
  for (let n = 0; n < shardCount(slug); n++) out.push(...loadShard(slug, n));
  return out;
}

/** Accepts one product-category slug or a comma-separated list (used by /categories/[slug]). Empty = whole catalogue. */
export function getProductsByCategories(slugs?: string): Product[] {
  return parseCategoryList(slugs).flatMap(getProductsByCategory);
}

/** A window of products across the given categories, loading only the shards that window touches. */
export function getProductsPage(offset: number, limit: number, slugs?: string): Product[] {
  const out: Product[] = [];
  let skip = offset;
  for (const cat of parseCategoryList(slugs)) {
    const count = manifest.categories[cat]?.count ?? 0;
    if (skip >= count) { skip -= count; continue; }
    for (let n = Math.floor(skip / SHARD); n < shardCount(cat) && out.length < limit; n++) {
      const rows = loadShard(cat, n);
      const from = n === Math.floor(skip / SHARD) ? skip % SHARD : 0;
      out.push(...rows.slice(from, from + (limit - out.length)));
    }
    skip = 0;
    if (out.length >= limit) break;
  }
  return out;
}

export function getProduct(category: string, slug: string): Product | undefined {
  const i = slugIndex(category).indexOf(slug);
  return i === -1 ? undefined : loadShard(category, Math.floor(i / SHARD))[i % SHARD];
}

export const getProductsByBrand = (slug: string) => getProductsByCategories().filter((p) => p.manufacturerSlug === slug);

/** Related parts come from the product's own shard, so one product page loads one ~1 MB file. */
export function getRelatedProducts(p: Product, n = 6): Product[] {
  const i = slugIndex(p.categorySlug).indexOf(p.slug);
  const rows = i === -1 ? [] : loadShard(p.categorySlug, Math.floor(i / SHARD));
  const sameType = rows.filter((x) => x.typeSlug === p.typeSlug && x.id !== p.id);
  const sameBrand = sameType.filter((x) => x.manufacturerSlug === p.manufacturerSlug);
  return [...sameBrand, ...sameType].slice(0, n);
}

export type ProductQuery = {
  category?: string;
  type?: string;
  brand?: string;
  q?: string;
  sort?: "relevance" | "pn-asc" | "pn-desc";
  offset?: number;
  limit?: number;
};

export function queryProducts({ category, type, brand, q, sort = "relevance", offset = 0, limit = 24 }: ProductQuery) {
  const typeSet = new Set((type ?? "").split(",").map((s) => s.trim()).filter(Boolean));
  const brandSet = new Set((brand ?? "").split(",").map((s) => s.trim()).filter(Boolean));
  const term = q?.trim().toLowerCase();

  // Fast path: plain paging needs a total from the manifest and only the shards for this page.
  if (!typeSet.size && !brandSet.size && !term && sort === "relevance") {
    return { total: countProducts(category), items: getProductsPage(offset, limit, category) };
  }

  let list = getProductsByCategories(category);
  if (typeSet.size) list = list.filter((p) => typeSet.has(p.typeSlug));
  if (brandSet.size) list = list.filter((p) => brandSet.has(p.manufacturerSlug));
  if (term) {
    const compact = term.replace(/[^a-z0-9]/g, "");
    list = list.filter(
      (p) =>
        p.keywords.includes(term) ||
        p.shortDescription.toLowerCase().includes(term) ||
        p.partNumber.toLowerCase().replace(/[^a-z0-9]/g, "").includes(compact),
    );
  }
  if (sort === "pn-asc") {
    list = [...list].sort((a, b) => a.partNumber.localeCompare(b.partNumber));
  } else if (sort === "pn-desc") {
    list = [...list].sort((a, b) => b.partNumber.localeCompare(a.partNumber));
  }
  return { total: list.length, items: list.slice(offset, offset + limit) };
}

export function getProductFacets({ category, brand }: { category?: string; brand?: string } = {}): {
  brands: FacetCount[];
  types: FacetCount[];
} {
  const fast = manifestFacets({ category, brand });
  if (fast) return fast;

  // category + brand together: count the rows.
  const list = getProductsByCategories(category).filter((p) => p.manufacturerSlug === brand);
  const brandMap = new Map<string, FacetCount>();
  const typeMap = new Map<string, FacetCount>();
  for (const p of list) {
    const b = brandMap.get(p.manufacturerSlug);
    if (b) b.count++;
    else brandMap.set(p.manufacturerSlug, { slug: p.manufacturerSlug, name: p.manufacturer, count: 1 });
    const t = typeMap.get(p.typeSlug);
    if (t) t.count++;
    else typeMap.set(p.typeSlug, { slug: p.typeSlug, name: p.type, count: 1 });
  }
  return {
    brands: [...brandMap.values()].sort((a, b) => b.count - a.count),
    types: [...typeMap.values()].sort((a, b) => b.count - a.count),
  };
}

export const latestUpdate = (list: Product[]) =>
  list.reduce((m, p) => (p.updatedAt > m ? p.updatedAt : m), "2025-01-01T00:00:00.000Z");

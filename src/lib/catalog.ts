import "server-only";
import categoriesJson from "@/data/categories.json";
import platformsJson from "@/data/site-categories.json";
import blogJson from "@/data/blog.json";
import manifestJson from "@/data/products-manifest.json";
import { buildGroups, normalizePlatform } from "./category-groups";
import type { BlogPost, Brand, FsgCategory, Industry, Platform, ProductCategory } from "./types";

/**
 * Light data access: categories, brands, industries, platforms, blog and catalogue-wide counts.
 *
 * This module must never import the product shards (src/data/products/*). The root layout and most
 * pages import from here, so keeping it small is what keeps cold starts fast. Anything that needs
 * actual product rows lives in ./data.ts.
 */
const cats = categoriesJson as unknown as {
  fsgCategories: FsgCategory[]; industries: Industry[]; productCategories: ProductCategory[]; partCategories: Brand[];
};
const platforms = (platformsJson as unknown as Platform[]).map(normalizePlatform);
const categoryGroups = buildGroups(platforms);
const posts = (blogJson as unknown as BlogPost[]).slice().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const getCategories = () => cats.productCategories;
export const getCategory = (slug: string) => cats.productCategories.find((c) => c.slug === slug);
export const getBrands = () => cats.partCategories;
export const getBrand = (slug: string) => cats.partCategories.find((b) => b.slug === slug);
export const getIndustries = () => cats.industries;
export const getIndustry = (slug: string) => cats.industries.find((i) => i.slug === slug);
export const getFsgCategories = () => cats.fsgCategories;
export const getPlatforms = () => platforms;
/** The /categories structure: reference groups, in reference order. */
export const getCategoryGroups = () => categoryGroups;
export const getPlatform = (slug: string) => platforms.find((p) => p.slug === slug);
export const getPosts = () => posts;
export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

/* ---- Catalogue counts and facets, read from the small manifest (no product rows are loaded) ---- */

export type FacetCount = { slug: string; name: string; count: number };
export type ProductManifest = {
  shardSize: number;
  total: number;
  updatedAt: string;
  order: string[];
  categories: Record<string, { count: number; shards: number; updatedAt: string; brands: FacetCount[]; types: FacetCount[] }>;
  brands: Record<string, { name: string; count: number; types: FacetCount[] }>;
};
export const manifest = manifestJson as unknown as ProductManifest;

export const getProductCount = () => manifest.total;
export const siteLastModified = () => manifest.updatedAt;
export const getCategoryUpdatedAt = (slug: string) => manifest.categories[slug]?.updatedAt ?? "2025-01-01T00:00:00.000Z";

/** Parses one product-category slug or a comma-separated list; empty/undefined means every category. */
export const parseCategoryList = (slugs?: string): string[] =>
  slugs ? [...new Set(slugs.split(",").map((s) => s.trim()).filter(Boolean))] : manifest.order;

/** Number of catalogue products in one or more product categories. */
export const countProducts = (slugs?: string) =>
  parseCategoryList(slugs).reduce((n, c) => n + (manifest.categories[c]?.count ?? 0), 0);

/** Brand / type facet counts for a category scope, or for one brand across the catalogue. */
export function manifestFacets({ category, brand }: { category?: string; brand?: string }): { brands: FacetCount[]; types: FacetCount[] } | null {
  if (brand && category) return null; // combined filters need a scan of the rows
  if (brand) {
    const b = manifest.brands[brand];
    return b ? { brands: [{ slug: brand, name: b.name, count: b.count }], types: b.types } : { brands: [], types: [] };
  }
  const brands = new Map<string, FacetCount>();
  const types = new Map<string, FacetCount>();
  const merge = (map: Map<string, FacetCount>, f: FacetCount) => {
    const e = map.get(f.slug);
    if (e) e.count += f.count;
    else map.set(f.slug, { ...f });
  };
  for (const c of parseCategoryList(category)) {
    const m = manifest.categories[c];
    if (!m) continue;
    m.brands.forEach((f) => merge(brands, f));
    m.types.forEach((f) => merge(types, f));
  }
  const byCount = (a: FacetCount, b: FacetCount) => b.count - a.count;
  return { brands: [...brands.values()].sort(byCount), types: [...types.values()].sort(byCount) };
}

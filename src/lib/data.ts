import "server-only";
import productsJson from "@/data/products.json";
import categoriesJson from "@/data/categories.json"
import platformsJson from "@/data/site-categories.json";
import blogJson from "@/data/blog.json";
import { buildGroups, normalizePlatform } from "./category-groups";
import type { BlogPost, Brand, FsgCategory, Industry, Platform, Product, ProductCategory } from "./types";

/**
 * Data access layer. Everything reads from dummy JSON today; to move to a database or search
 * service with 50,000+ rows, replace the bodies of these functions and keep the signatures.
 */
const products = productsJson as unknown as Product[];
const cats = categoriesJson as unknown as {
  fsgCategories: FsgCategory[]; industries: Industry[]; productCategories: ProductCategory[]; partCategories: Brand[];
};
const platforms = (platformsJson as unknown as Platform[]).map(normalizePlatform);
const categoryGroups = buildGroups(platforms);
const posts = (blogJson as unknown as BlogPost[]).slice().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

const byCategory = new Map<string, Product[]>();
const bySlug = new Map<string, Product>();
for (const p of products) {
  bySlug.set(`${p.categorySlug}/${p.slug}`, p);
  (byCategory.get(p.categorySlug) ?? byCategory.set(p.categorySlug, []).get(p.categorySlug)!).push(p);
}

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

export const getAllProducts = () => products;
export const getProductCount = () => products.length;
export const getProduct = (category: string, slug: string) => bySlug.get(`${category}/${slug}`);
export const getProductsByCategory = (slug: string) => byCategory.get(slug) ?? [];
/** Accepts one product-category slug or a comma-separated list (used by /categories/[slug]). */
export function getProductsByCategories(slugs?: string): Product[] {
  if (!slugs) return products;
  const list = [...new Set(slugs.split(",").map((s) => s.trim()).filter(Boolean))];
  if (list.length === 1) return getProductsByCategory(list[0]);
  return list.flatMap(getProductsByCategory);
}
export const getProductsByBrand = (slug: string) => products.filter((p) => p.manufacturerSlug === slug);

export function getRelatedProducts(p: Product, n = 6): Product[] {
  const sameType = (byCategory.get(p.categorySlug) ?? []).filter((x) => x.typeSlug === p.typeSlug && x.id !== p.id);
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
  let list = getProductsByCategories(category);
  if (type) {
    const typeSet = new Set(type.split(",").map((s) => s.trim()).filter(Boolean));
    if (typeSet.size) list = list.filter((p) => typeSet.has(p.typeSlug));
  }
  if (brand) {
    const brandSet = new Set(brand.split(",").map((s) => s.trim()).filter(Boolean));
    if (brandSet.size) list = list.filter((p) => brandSet.has(p.manufacturerSlug));
  }
  const term = q?.trim().toLowerCase();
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

export type FacetCount = { slug: string; name: string; count: number };

export function getProductFacets({ category, brand }: { category?: string; brand?: string } = {}): {
  brands: FacetCount[];
  types: FacetCount[];
} {
  let list = getProductsByCategories(category);
  if (brand) list = list.filter((p) => p.manufacturerSlug === brand);

  const brandMap = new Map<string, FacetCount>();
  const typeMap = new Map<string, FacetCount>();

  for (const p of list) {
    const existingBrand = brandMap.get(p.manufacturerSlug);
    if (existingBrand) existingBrand.count++;
    else brandMap.set(p.manufacturerSlug, { slug: p.manufacturerSlug, name: p.manufacturer, count: 1 });

    const existingType = typeMap.get(p.typeSlug);
    if (existingType) existingType.count++;
    else typeMap.set(p.typeSlug, { slug: p.typeSlug, name: p.type, count: 1 });
  }

  return {
    brands: [...brandMap.values()].sort((a, b) => b.count - a.count),
    types: [...typeMap.values()].sort((a, b) => b.count - a.count),
  };
}

export const latestUpdate = (list: Product[]) =>
  list.reduce((m, p) => (p.updatedAt > m ? p.updatedAt : m), "2025-01-01T00:00:00.000Z");
export const siteLastModified = () => latestUpdate(products);

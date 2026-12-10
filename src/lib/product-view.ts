import type { Product } from "./types";

/** Lightweight product shape sent to the browser (keeps list payloads small). */
export type ProductListItem = Pick<
  Product, "id" | "slug" | "categorySlug" | "partNumber" | "shortDescription" | "manufacturer" | "type" | "glyph"
>;

export const toListItem = (p: Product): ProductListItem => ({
  id: p.id, slug: p.slug, categorySlug: p.categorySlug, partNumber: p.partNumber,
  shortDescription: p.shortDescription, manufacturer: p.manufacturer, type: p.type, glyph: p.glyph,
});

export const productPath = (p: Pick<Product, "categorySlug" | "slug">) => `/products/${p.categorySlug}/${p.slug}`;
export const productTitle = (p: Pick<Product, "shortDescription" | "partNumber">) => `${p.shortDescription} ${p.partNumber}`;

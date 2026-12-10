export type Faq = { q: string; a: string };

export type Product = {
  id: string; nsn: string; cage: string; partNumber: string; description: string; shortDescription: string;
  fsg: string; fsc: string; category: string; manufacturer: string; manufacturerSlug: string;
  condition: string; stockStatus: string; quantityAvailable: number | null; unitPrice: number | null; currency: string;
  datasheetUrl: string; crossReferences: string[];
  specifications: { material: string; weight: string; dimensions: string; operatingTemp: string; certifications: string[] };
  tags: string[]; createdAt: string; updatedAt: string; slug: string; categorySlug: string; typeSlug: string; type: string;
  displayTitle: string; aliases: string[]; keywords: string; recordDescription: string; imageUrl: string; glyph: Glyph;
};
export type Glyph = "blade" | "ring" | "valve" | "cylinder" | "board" | "plate";

export type ProductCategory = {
  id: string; name: string; slug: string; type: "product"; industryIds: string[]; description: string; icon: string;
  longDescription: string[]; applications: string[]; rfqChecklist: string[]; faqs: [string, string][];
  types: { slug: string; name: string; noun: string; role: string }[]; brandSlugs: string[]; partCount: number;
};
export type Brand = {
  id: string; name: string; slug: string; type: "part"; manufacturer: string; officialSite: string; description: string;
  industryIds: string[]; categorySlugs: string[]; partCount: number;
};
export type Industry = {
  id: string; name: string; slug: string; icon: string; description: string; longDescription: string; partCount: number;
  keyParts: string[]; clients: string[]; categorySlugs: string[]; platformSlugs: string[]; rfqNote: string;
};
export type FsgCategory = { id: string; name: string; fsg: string; fsc: string; description: string; icon: string; partCount: number };
export type Platform = {
  id: string; name: string; slug: string; group: string; maker: string; description: string; intro: string;
  partCount: number | null; image: string; icon: string; features: string[]; categorySlugs: string[];
};
export type BlogPost = {
  slug: string; title: string; description: string; excerpt: string; category: string; publishedAt: string; updatedAt: string;
  readingMinutes: number; sections: { h2: string; paragraphs: string[]; list?: string[] }[]; relatedCategorySlugs: string[];
};

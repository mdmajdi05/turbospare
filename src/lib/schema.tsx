import type { Faq, Product, BlogPost } from "./types";
import { SITE, ADDRESS_LINE, abs } from "./site";

type Json = Record<string, unknown>;
export const ORG_ID = `${SITE.url}/#organization`;
export const SITE_ID = `${SITE.url}/#website`;

export const organizationNode = (): Json => ({
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE.name,
  url: abs("/"),
  logo: abs("/logo.svg"),
  email: SITE.email,
  telephone: SITE.phone,
  description: "Turbospare is a Houston, Texas supplier handling quotation requests for aircraft, aircraft engine and gas turbine spare parts.",
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.city,
    addressRegion: SITE.address.region,
    postalCode: SITE.address.postalCode,
    addressCountry: SITE.address.country,
  },
  contactPoint: [{ "@type": "ContactPoint", contactType: "sales", email: SITE.email, telephone: SITE.phone, availableLanguage: "English" }],
});

export const websiteNode = (): Json => ({
  "@type": "WebSite", "@id": SITE_ID, url: abs("/"), name: SITE.name, publisher: { "@id": ORG_ID }, inLanguage: "en-US",
});

export type Crumb = { name: string; path: string };

export const breadcrumbNode = (crumbs: Crumb[]): Json => ({
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
});

export const faqNode = (faqs: Faq[]): Json => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const itemListNode = (items: { name: string; path: string }[]): Json => ({
  "@type": "ItemList",
  numberOfItems: items.length,
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: abs(it.path) })),
});

export const productNode = (p: Product, path: string, typeName: string): Json => ({
  "@type": "Product",
  "@id": `${abs(path)}#product`,
  name: `${p.shortDescription} ${p.partNumber}`,
  description: p.description,
  sku: p.partNumber,
  mpn: p.partNumber,
  category: typeName,
  url: abs(path),
  ...(p.manufacturer !== "Various" ? { brand: { "@type": "Brand", name: p.manufacturer } } : {}),
});

export const blogNode = (b: BlogPost, path: string): Json => ({
  "@type": "BlogPosting",
  "@id": `${abs(path)}#article`,
  headline: b.title,
  description: b.description,
  datePublished: b.publishedAt,
  dateModified: b.updatedAt,
  mainEntityOfPage: abs(path),
  author: { "@id": ORG_ID },
  publisher: { "@id": ORG_ID },
  image: abs(`/og?t=${encodeURIComponent(b.title.slice(0, 90))}`),
  articleSection: b.category,
  inLanguage: "en-US",
});

type GraphInput = {
  path: string; name: string; description: string;
  pageType?: "WebPage" | "CollectionPage" | "ContactPage" | "AboutPage" | "FAQPage";
  crumbs?: Crumb[]; faqs?: Faq[]; home?: boolean; extra?: Json[];
};

export function pageGraph({ path, name, description, pageType = "WebPage", crumbs, faqs, home, extra = [] }: GraphInput): Json {
  const pageId = `${abs(path)}#webpage`;
  const nodes: Json[] = [
    organizationNode(),
    ...(home ? [websiteNode()] : []),
    {
      "@type": pageType === "FAQPage" ? "WebPage" : pageType, "@id": pageId, url: abs(path), name, description,
      isPartOf: { "@id": SITE_ID }, inLanguage: "en-US", publisher: { "@id": ORG_ID },
      ...(crumbs && crumbs.length > 1 ? { breadcrumb: { "@id": `${abs(path)}#breadcrumb` } } : {}),
    },
    ...(crumbs && crumbs.length > 1 ? [{ ...breadcrumbNode(crumbs), "@id": `${abs(path)}#breadcrumb` }] : []),
    ...(SITE.faqSchema && faqs?.length ? [{ ...faqNode(faqs), "@id": `${abs(path)}#faq` }] : []),
    ...extra,
  ];
  if (!home) nodes.push({ "@type": "WebSite", "@id": SITE_ID, url: abs("/"), name: SITE.name });
  return { "@context": "https://schema.org", "@graph": nodes };
}

export const addressText = ADDRESS_LINE;

export function JsonLd({ data }: { data: Json }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

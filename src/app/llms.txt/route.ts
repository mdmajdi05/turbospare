import { getBrands, getCategories, getIndustries, getPlatforms, getPosts } from "@/lib/catalog";
import { ADDRESS_LINE, SITE, abs } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const L = (name: string, path: string, note?: string) => `- [${name}](${abs(path)})${note ? `: ${note}` : ""}`;
  const body = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.name} is an independent, quotation-based supplier of aircraft, aircraft engine and gas turbine spare parts, based in Houston, Texas. Buyers send a part number, NSN or equipment model and receive a written quotation stating the part offered, condition, documents, lead time and terms. This website has no online checkout or published prices. ${SITE.name} is not a manufacturer and does not claim to be an authorised distributor of any manufacturer; manufacturer names are used for identification only.`,
    "",
    "## Company",
    `- Address: ${ADDRESS_LINE}`,
    `- Phone: ${SITE.phone}`,
    `- Sales email: ${SITE.email}`,
    "",
    "## Key pages",
    L("Home", "/"), L("About", "/about"), L("Products", "/products", "catalogue by category"),
    L("Request a quote", "/request-a-quote"), L("Quality and compliance", "/quality-compliance", "documentation and traceability practice"),
    L("Contact", "/contact"), L("FAQ", "/faq"), L("HTML sitemap", "/sitemap"), L("XML sitemap index", "/sitemap.xml"),
    "",
    "## Product categories",
    ...getCategories().map((c) => L(c.name, `/products/${c.slug}`, c.description)),
    "",
    "## Categories (engine and turbine platforms, part groups, procurement routes)",
    ...getPlatforms().map((p) => L(p.name, `/categories/${p.slug}`)),
    "",
    "## Manufacturer references (identification only, no affiliation)",
    ...getBrands().map((b) => L(b.manufacturer, `/brands/${b.slug}`)),
    "",
    "## Industries",
    ...getIndustries().map((i) => L(i.name, `/industries/${i.slug}`)),
    "",
    "## Resources",
    ...getPosts().map((p) => L(p.title, `/blog/${p.slug}`, p.description)),
    "",
    "## Notes",
    "- Catalogue listings identify part numbers and do not indicate stock, price or fitment. Availability, condition and documentation are confirmed per part by written quotation.",
    "- Product pages follow the pattern /products/{category}/{manufacturer-partnumber}. A full list is in the XML sitemap.",
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, s-maxage=86400" } });
}

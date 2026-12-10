import Link from "next/link";
import { PageHero } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd, pageGraph } from "@/lib/schema";
import { getBrands, getCategories, getIndustries, getPlatforms, getPosts, getProductCount } from "@/lib/data";
import { HTML_SITEMAP_PAGE_SIZE } from "@/lib/sitemap";
import { SITEMAP_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";

export const metadata = meta("/sitemap", "Sitemap: All Turbospare Pages and Product Directories", "Find every page on the Turbospare website: product categories, engine platforms, brands, industries, resources and paginated product directories.", { tails: [] });
const crumbs = [{ name: "Home", path: "/" }, { name: "Sitemap", path: "/sitemap" }];

export default function HtmlSitemap() {
  const pages = Math.ceil(getProductCount() / HTML_SITEMAP_PAGE_SIZE);
  const groups: [string, [string, string][]][] = [
    ["Main pages", [["/", "Home"], ["/about", "About"], ["/products", "Products"], ["/engine-platforms", "Engine platforms"], ["/brands", "Brands"], ["/industries", "Industries"], ["/federal-supply-groups", "Federal supply groups"], ["/quality-compliance", "Quality & compliance"], ["/blog", "Resources"], ["/faq", "FAQ"], ["/contact", "Contact"], ["/request-a-quote", "Request a quote"]]],
    ["Product categories", getCategories().map((c) => [`/products/${c.slug}`, c.name])],
    ["Engine platforms", getPlatforms().map((p) => [`/engine-platforms/${p.slug}`, p.name])],
    ["Brands", getBrands().map((b) => [`/brands/${b.slug}`, b.manufacturer])],
    ["Industries", getIndustries().map((i) => [`/industries/${i.slug}`, i.name])],
    ["Resources", getPosts().map((p) => [`/blog/${p.slug}`, p.title])],
  ];
  return (
    <>
      <JsonLd data={pageGraph({ path: "/sitemap", name: "Sitemap", description: "HTML sitemap.", crumbs, faqs: SITEMAP_FAQS })} />
      <PageHero title="Sitemap" crumbs={crumbs} intro="Every section of the site, plus a directory of all catalogue part numbers." />
      <section className="section">
        <div className="wrap grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {groups.map(([t, links]) => (<div key={t}><h2 className="text-xl">{t}</h2><ul className="mt-3 space-y-1.5">{links.map(([h, l]) => <li key={h}><Link href={h} className="link">{l}</Link></li>)}</ul></div>))}
          <div className="md:col-span-2 lg:col-span-3">
            <h2 className="text-xl">Product directory</h2>
            <p className="mt-2 max-w-[65ch] text-muted">All {getProductCount().toLocaleString("en-US")} catalogue part numbers, {HTML_SITEMAP_PAGE_SIZE} per page.</p>
            <ul className="mt-3 flex flex-wrap gap-2">{Array.from({ length: pages }, (_, i) => <li key={i}><Link href={`/sitemap/products/${i + 1}`} className="btn btn-outline min-h-10! px-3! py-1.5! text-sm">Page {i + 1}</Link></li>)}</ul>
          </div>
        </div>
      </section>
      <FaqSection faqs={SITEMAP_FAQS} />
    </>
  );
}

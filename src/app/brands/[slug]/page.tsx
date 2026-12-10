import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, Package } from "lucide-react";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { QuoteButton } from "@/components/QuoteButton";
import { JsonLd, pageGraph } from "@/lib/schema";
import { getBrand, getBrands, getCategory, getProductFacets, queryProducts } from "@/lib/data";
import { brandFaqs } from "@/lib/faqs";
import { meta } from "@/lib/page";
import { ProductExplorer } from "@/components/ProductExplorer";
import { toListItem } from "@/lib/product-view";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getBrands().map((b) => ({ slug: b.slug }));

export async function generateMetadata({ params }: P) {
  const b = getBrand((await params).slug);
  if (!b) return {};
  return meta(`/brands/${b.slug}`, `${b.manufacturer} Part Number Quotes`, `${b.description} Turbospare is independent and not affiliated with ${b.manufacturer}. Request a quote with your part number.`, { tails: [" | Turbospare", " Supplier"] });
}

export default async function BrandPage({ params }: P) {
  const b = getBrand((await params).slug);
  if (!b) notFound();
  const path = `/brands/${b.slug}`;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Brands", path: "/brands" }, { name: b.manufacturer, path }];
  const cats = b.categorySlugs.map(getCategory).filter(Boolean);
  const faqs = brandFaqs(b, cats.map((c) => c!.name));
  const { total, items } = queryProducts({ brand: b.slug, limit: 24 });
  const facets = getProductFacets({ brand: b.slug });
  const ctx = { productName: `${b.manufacturer} part` };
  return (
    <>
      <JsonLd data={pageGraph({ path, name: `${b.manufacturer} part references`, description: b.description, pageType: "CollectionPage", crumbs, faqs })} />
      <PageHero title={`${b.manufacturer} part number references`} crumbs={crumbs} intro={b.description}>
        <QuoteButton context={ctx} /><a className="btn btn-outline" href={b.officialSite} target="_blank" rel="noopener noreferrer">Official manufacturer site<ExternalLink className="size-4" aria-hidden /></a>
      </PageHero>
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-14">
          <div className="article">
            <h2>How to request {b.manufacturer} parts</h2>
            <p>Send the manufacturer part number exactly as it appears on the data plate or in the illustrated parts catalogue, with any dash number or suffix, together with the equipment model, quantity, condition and documents you need. Where a number has been superseded, include both numbers.</p>
            <p>Turbospare is an independent supplier. We are not affiliated with {b.manufacturer} and do not claim to be an authorised distributor. The manufacturer’s name is used here to identify part numbers, and its trademarks belong to their owner. If a quotation involves a manufacturer-approved source or a specific release document, the quotation says so.</p>
            <h3 className="mt-8!">Categories with {b.manufacturer} references</h3>
            <ul>{cats.map((c) => <li key={c!.slug}><Link className="link" href={`/products/${c!.slug}`}>{c!.name}</Link></li>)}</ul>
          </div>
          <div className="titleblock h-fit p-5 sm:p-6">
            <span className="icon-tile mb-4"><Package className="size-6" aria-hidden /></span>
            <h2 className="text-xl">Catalogue listings</h2>
            <p className="mt-2 text-sm text-muted">{total} listings reference {b.manufacturer}. Listings identify part numbers; they do not show stock.</p>
            <QuoteButton className="mt-4 w-full" context={ctx} />
          </div>
        </div>
      </section>
      <section className="section border-y border-line bg-white">
        <div className="wrap">
          <Suspense fallback={null}>
            <ProductExplorer
              brand={b.slug}
              facets={facets}
              exploreLabel={b.manufacturer}
              overviewText={`${total.toLocaleString("en-US")} catalogue listings referencing ${b.manufacturer}. ${b.description}`}
              initial={{ total, items: items.map(toListItem) }}
              heading={`Available ${b.manufacturer} Listings`}
            />
          </Suspense>
        </div>
      </section>
      <FaqSection faqs={faqs} />
      <CtaBand context={ctx} />
    </>
  );
}

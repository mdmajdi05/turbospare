import { Suspense } from "react";
import Link from "next/link";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { ArrowUpRight } from "lucide-react";
import { Icon } from "@/components/Icon";
import { ProductExplorer } from "@/components/ProductExplorer";
import { JsonLd, pageGraph, itemListNode } from "@/lib/schema";
import { getCategoryCardStyle } from "@/lib/category-styles";
import { getCategories, getFsgCategories, getProductCount, getProductFacets, queryProducts } from "@/lib/data";
import { toListItem } from "@/lib/product-view";
import { PRODUCTS_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";

export const metadata = meta("/products", "Aircraft & Turbine Spare Parts Catalogue", "Browse aircraft engine, turbine, APU, hydraulic, fuel, electrical and avionics spare part categories. Search by part number and request a quote from Turbospare.", { tails: [" | Turbospare"] });
const crumbs = [{ name: "Home", path: "/" }, { name: "Products", path: "/products" }];

export default function ProductsPage() {
  const cats = getCategories();
  const { total, items } = queryProducts({ limit: 24 });
  const facets = getProductFacets();
  return (
    <>
      <JsonLd data={pageGraph({ path: "/products", name: "Products", description: "Spare parts catalogue by category.", pageType: "CollectionPage", crumbs, faqs: PRODUCTS_FAQS, extra: [itemListNode(cats.map((c) => ({ name: c.name, path: `/products/${c.slug}` })))] })} />
      <PageHero title="Aircraft and turbine spare parts catalogue" crumbs={crumbs}
        intro={`Thirteen categories and ${getProductCount().toLocaleString("en-US")} catalogue listings. Find a part number, then request a quote. Listings help identify a part; they do not show stock or price.`} />
      <section className="section border-y border-line bg-white" id="catalogue">
        <div className="wrap">
          <Suspense fallback={<p className="text-muted">Loading catalogue…</p>}>
            <ProductExplorer
              initial={{ total, items: items.map(toListItem) }}
              facets={facets}
              exploreLabel="All Parts"
              overviewText={`Browse ${total.toLocaleString("en-US")} aircraft engine, turbine, APU, hydraulic and airframe part numbers. Availability, condition and documentation are confirmed by quote.`}
              readUrlQuery
              heading="Available Part Numbers"
            />
          </Suspense>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>What is a federal supply group?</h2>
          <p className="mt-3 max-w-[66ch]">Government cataloguing groups items by function: a two-digit federal supply group (FSG) contains four-digit classes (FSC), and the FSC starts every national stock number. Our catalogue records both so that NSN-based requests can be matched. <Link className="link" href="/federal-supply-groups">See all supply groups</Link>.</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {getFsgCategories().map((g) => <li key={g.id} className="rounded-full border border-line bg-white px-4 py-2 text-sm shadow-sm"><span className="pn font-medium">FSG {g.fsg}</span> {g.name}</li>)}
          </ul>
        </div>
      </section>
      <FaqSection faqs={PRODUCTS_FAQS} />
      <CtaBand />
    </>
  );
}

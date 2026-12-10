import { notFound } from "next/navigation";
import Link from "next/link";
import { Package } from "lucide-react";
import { Suspense } from "react";
import { PageHero, CtaBand, SectionHead } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { QuoteButton } from "@/components/QuoteButton";
import { ProductExplorer } from "@/components/ProductExplorer";
import { JsonLd, pageGraph, itemListNode } from "@/lib/schema";
import { getBrand, getCategories, getCategory, getIndustries, getPlatforms, getProductFacets, queryProducts } from "@/lib/data";
import { toListItem, productPath, productTitle } from "@/lib/product-view";
import { categoryFaqs } from "@/lib/faqs";
import { meta } from "@/lib/page";

type P = { params: Promise<{ category: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getCategories().map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: P) {
  const c = getCategory((await params).category);
  if (!c) return {};
  return meta(`/products/${c.slug}`, `${c.name} Supplier`, `${c.description} Request a quote from Turbospare with your part number and equipment model.`, { tails: [" | Turbospare", " – Request a Quote"] });
}

export default async function CategoryPage({ params }: P) {
  const c = getCategory((await params).category);
  if (!c) notFound();
  const path = `/products/${c.slug}`;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Products", path: "/products" }, { name: c.name, path }];
  const { total, items } = queryProducts({ category: c.slug, limit: 24 });
  const facets = getProductFacets({ category: c.slug });
  const faqs = categoryFaqs(c);
  const brands = c.brandSlugs.map(getBrand).filter(Boolean);
  const industries = getIndustries().filter((i) => c.industryIds.includes(i.id));
  const platforms = getPlatforms().filter((p) => p.categorySlugs.includes(c.slug));

  return (
    <>
      <JsonLd data={pageGraph({ path, name: c.name, description: c.description, pageType: "CollectionPage", crumbs, faqs, extra: [itemListNode(items.map((p) => ({ name: productTitle(p), path: productPath(p) })))] })} />
      <PageHero title={c.name} intro={c.description} crumbs={crumbs}>
        <QuoteButton context={{ productName: c.name }} />
        <Link href="/request-a-quote" className="btn btn-outline">Open the quote form</Link>
      </PageHero>

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16">
          <div className="article">
            <h2>About {c.name.toLowerCase()}</h2>
            {c.longDescription.map((t) => <p key={t}>{t}</p>)}
            <h3 className="mt-8!">Part types in this category</h3>
            <dl className="divide-y divide-line border-y border-line">
              {c.types.map((t) => (<div key={t.slug} className="py-3"><dt className="font-display text-lg font-semibold">{t.name}</dt><dd className="mt-1 max-w-none text-[0.97rem] text-muted">{t.role}</dd></div>))}
            </dl>
            <h3 className="mt-8!">Where these parts are used</h3>
            <ul>{c.applications.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="titleblock p-5">
              <h2 className="text-xl">Include in your request</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.95rem]">{c.rfqChecklist.map((r) => <li key={r}>{r}</li>)}</ul>
              <QuoteButton className="mt-5 w-full" context={{ productName: c.name }} />
            </div>
            {brands.length > 0 && (<div><h2 className="text-xl">Manufacturer references</h2><ul className="mt-2 flex flex-wrap gap-2">{brands.map((b) => <li key={b!.slug}><Link href={`/brands/${b!.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold text-ink-800 transition-colors hover:border-leaf-500 hover:bg-leaf-50"><Package className="size-3.5 text-leaf-700" aria-hidden />{b!.manufacturer}</Link></li>)}</ul></div>)}
          </aside>
        </div>
      </section>

      <section className="section border-y border-line bg-white" id="catalogue">
        <div className="wrap">
          <Suspense fallback={null}>
            <ProductExplorer
              category={c.slug}
              types={c.types}
              facets={facets}
              exploreLabel={c.name}
              overviewText={`${c.name}: ${total.toLocaleString("en-US")} part numbers across ${c.types.length} part types. ${c.description}`}
              initial={{ total, items: items.map(toListItem) }}
              heading={`Available ${c.name}`}
            />
          </Suspense>
        </div>
      </section>

      {(industries.length > 0 || platforms.length > 0) && (
        <section className="section">
          <div className="wrap grid gap-10 md:grid-cols-2">
            {industries.length > 0 && (<div><SectionHead title="Industries that request these parts" /><ul className="space-y-2">{industries.map((i) => <li key={i.slug}><Link className="link" href={`/industries/${i.slug}`}>{i.name}</Link></li>)}</ul></div>)}
            {platforms.length > 0 && (<div><SectionHead title="Related engine platforms" /><ul className="space-y-2">{platforms.map((p) => <li key={p.slug}><Link className="link" href={`/engine-platforms/${p.slug}`}>{p.name}</Link></li>)}</ul></div>)}
          </div>
        </section>
      )}
      <FaqSection faqs={faqs} />
      <CtaBand context={{ productName: c.name }} />
    </>
  );
}

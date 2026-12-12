import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, Clock, Globe } from "lucide-react";
import { PageHero, CtaBand, SectionHead } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { QuoteButton } from "@/components/QuoteButton";
import { ProductExplorer } from "@/components/ProductExplorer";
import { Icon } from "@/components/Icon";
import { JsonLd, pageGraph, itemListNode } from "@/lib/schema";
import { getCategory, getCategoryGroups, getIndustries, getPlatform, getPlatforms } from "@/lib/catalog";
import { getProductFacets, getProductsByCategories, queryProducts } from "@/lib/data";
import { toListItem, productPath, productTitle } from "@/lib/product-view";
import { platformFaqs } from "@/lib/faqs";
import { SITE } from "@/lib/site";
import { meta } from "@/lib/page";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getPlatforms().map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: P) {
  const p = getPlatform((await params).slug);
  if (!p) return {};
  return meta(`/categories/${p.slug}`, p.name, p.description, { tails: [" | Turbospare", " – Request a Quote"], extras: ["Fitment is confirmed against manufacturer data."] });
}

const BADGES = [
  { icon: Globe, label: "Global Supply" },
  { icon: BadgeCheck, label: "Quality-Assured Parts" },
  { icon: Clock, label: "Quick Quotations" },
];

export default async function CategoryDetailPage({ params }: P) {
  const p = getPlatform((await params).slug);
  if (!p) notFound();
  const path = `/categories/${p.slug}`;
  const group = getCategoryGroups().find((g) => g.name === p.group);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Categories", path: "/categories" }, { name: p.name, path }];
  const short = p.name.replace(/ (Gas Turbine|Turbine|Turboprop Engine|Turbofan Engine|Industrial Gas Turbine) Parts$| Parts$/, "");
  const faqs = platformFaqs(p, short);
  const ctx = { productName: p.name };

  const scope = p.categorySlugs.join(",");
  const { total, items } = queryProducts({ category: scope, limit: 24 });
  const facets = getProductFacets({ category: scope });
  const scoped = getProductsByCategories(scope);

  // Most common part-number prefixes, e.g. "HOT" in HOT-8473F.
  const prefixCounts = new Map<string, number>();
  for (const x of scoped) {
    const prefix = x.partNumber.split(/[-\s/]/)[0].toUpperCase();
    if (prefix) prefixCounts.set(prefix, (prefixCounts.get(prefix) ?? 0) + 1);
  }
  const prefixes = [...prefixCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => k);

  const productCats = p.categorySlugs.map(getCategory).filter((c): c is NonNullable<typeof c> => Boolean(c));
  const industries = getIndustries().filter((i) => i.platformSlugs.includes(p.slug));
  const siblings = (group?.items ?? []).filter((x) => x.slug !== p.slug);
  const tabs = siblings.slice(0, 6);
  const moreInGroup = siblings.length - tabs.length;
  const nf = (n: number) => n.toLocaleString("en-US");

  const tabClass = "inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors";

  return (
    <>
      <JsonLd
        data={pageGraph({
          path,
          name: p.name,
          description: p.description,
          pageType: "CollectionPage",
          crumbs,
          faqs,
          extra: [itemListNode(items.map((x) => ({ name: productTitle(x), path: productPath(x) })))],
        })}
      />
      <PageHero
        eyebrow={p.group}
        title={p.name}
        crumbs={crumbs}
        intro={p.description}
        aside={
          <div className="titleblock px-6 py-5 text-center">
            <p className="font-display text-3xl font-extrabold text-leaf-700">{nf(total)}</p>
            <p className="text-sm font-semibold text-muted">listed part numbers</p>
          </div>
        }
      >
        <ul className="flex w-full flex-wrap gap-2">
          {BADGES.map((b) => (
            <li key={b.label} className="inline-flex items-center gap-1.5 rounded-full border border-leaf-200 bg-white px-3 py-1.5 text-sm font-semibold text-leaf-800">
              <b.icon className="size-4" aria-hidden />
              {b.label}
            </li>
          ))}
        </ul>
        <QuoteButton context={ctx} />
        <Link href="/request-a-quote" className="btn btn-outline">Open the quote form</Link>
      </PageHero>

      {/* Sibling categories in the same group, shown as tabs */}
      <nav aria-label={`More in ${p.group}`} className="border-b border-line bg-white">
        <div className="wrap flex items-center gap-2 overflow-x-auto py-3">
          <span aria-current="page" className={`${tabClass} border-leaf-700 bg-leaf-700 text-white shadow-sm`}>
            All {short} <span className="opacity-80">({nf(total)})</span>
          </span>
          {tabs.map((t) => (
            <Link key={t.slug} href={`/categories/${t.slug}`} className={`${tabClass} border-line bg-white text-ink-800 hover:border-leaf-500 hover:bg-leaf-50 hover:text-leaf-800`}>
              {t.name.replace(/ (Gas Turbine|Turbine|Turboprop Engine|Turbofan Engine|Industrial Gas Turbine) Parts$| Parts$/, "")}
            </Link>
          ))}
          {moreInGroup > 0 && group && (
            <Link href={`/categories#${group.id}`} className={`${tabClass} border-dashed border-leaf-200 bg-white text-leaf-800 hover:bg-leaf-50`}>
              +{moreInGroup} more
            </Link>
          )}
        </div>
      </nav>

      <section className="section border-b border-line" id="catalogue">
        <div className="wrap">
          <Suspense fallback={null}>
            <ProductExplorer
              category={scope}
              facets={facets}
              exploreLabel={p.name}
              overviewText={`${nf(total)} part numbers from ${facets.brands.length} ${facets.brands.length === 1 ? "brand" : "brands"}, supplied worldwide on request. ${p.description} Availability, condition and documentation are confirmed by quote.`}
              initial={{ total, items: items.map(toListItem) }}
              heading={`Available ${p.name}`}
            />
          </Suspense>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
          <div className="article">
            <h2>About {short} parts</h2>
            <p>{p.intro}</p>
            <p>This page describes how to frame a parts request for the family. It does not state that any listed part fits a particular unit. Fitment depends on the unit’s model, build standard, modification status and the manufacturer’s current data, and we confirm it against those sources when we quote.</p>
            <h3 className="mt-8!">Part groups buyers commonly request</h3>
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <h3 className="mt-8!">What to include in the request</h3>
            <ul>
              <li>Unit model and series, and the serial number if the part is configuration dependent</li>
              <li>Manufacturer part number, with any dash number or suffix</li>
              <li>Stage or position, or the manual figure and item number</li>
              <li>Quantity, condition and documentation required</li>
              <li>Delivery location and need-by date</li>
            </ul>
          </div>
          <aside className="space-y-6">
            <div className="titleblock p-5">
              <h2 className="text-xl">Sourcing snapshot</h2>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
                {[
                  [nf(total), "listed part numbers"],
                  [String(facets.brands.length), facets.brands.length === 1 ? "manufacturer" : "manufacturers"],
                  [String(facets.types.length), facets.types.length === 1 ? "part-type group" : "part-type groups"],
                ].map(([n, l]) => (
                  <div key={l} className="rounded-xl border border-leaf-200 bg-leaf-50 px-2 py-3">
                    <dd className="font-display text-xl font-extrabold text-leaf-800">{n}</dd>
                    <dt className="mt-0.5 text-xs font-semibold text-muted">{l}</dt>
                  </div>
                ))}
              </dl>
              {prefixes.length > 0 && (
                <p className="mt-4 text-[0.95rem]">
                  Common part-number prefixes: {prefixes.map((x, i) => <span key={x}>{i > 0 && ", "}<span className="pn font-semibold">{x}</span></span>)}.
                </p>
              )}
              <p className="mt-2 text-sm leading-relaxed text-muted">Condition, availability and documentation are confirmed by written quotation for each part number.</p>
              <QuoteButton className="mt-5 w-full" context={ctx} />
            </div>
            <dl className="titleblock text-[0.95rem]">
              {[["Category group", p.group], ["Manufacturer reference", p.maker]].map(([k, v]) => <div key={k} className="grid grid-cols-[10rem_1fr] gap-3 border-b border-ink-900/20 px-4 py-2.5 last:border-b-0"><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </aside>
        </div>
      </section>

      <section className="section border-y border-line bg-white">
        <div className="wrap">
          <SectionHead eyebrow="Related" title="Related categories and sources" href="/categories" hrefLabel="All categories" />
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {siblings.length > 0 && (
              <div>
                <h3>More in {p.group}</h3>
                <ul className="mt-3 space-y-2">
                  {siblings.slice(0, 8).map((x) => <li key={x.slug} className="flex items-center gap-2"><Icon name={x.icon} className="size-4 text-leaf-700" /><Link className="link" href={`/categories/${x.slug}`}>{x.name}</Link></li>)}
                </ul>
              </div>
            )}
            {productCats.length > 0 && (
              <div>
                <h3>Broader product categories</h3>
                <ul className="mt-3 space-y-2">
                  {productCats.map((c) => <li key={c.slug} className="flex items-center gap-2"><Icon name={c.icon} className="size-4 text-leaf-700" /><Link className="link" href={`/products/${c.slug}`}>{c.name}</Link></li>)}
                </ul>
                <p className="mt-4 text-sm"><Link className="link" href="/brands">See manufacturer references</Link></p>
              </div>
            )}
            {industries.length > 0 && (
              <div>
                <h3>Industries</h3>
                <ul className="mt-3 space-y-2">
                  {industries.map((i) => <li key={i.slug} className="flex items-center gap-2"><Icon name={i.icon} className="size-4 text-leaf-700" /><Link className="link" href={`/industries/${i.slug}`}>{i.name}</Link></li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <FaqSection faqs={faqs} />
      <CtaBand
        context={ctx}
        title="Need a part urgently?"
        text={`Call ${SITE.phone} and mark your written request as urgent. Include the part number, equipment model, quantity and need-by date, and we will check sourcing first.`}
      />
    </>
  );
}

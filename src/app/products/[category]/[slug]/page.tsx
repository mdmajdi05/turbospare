import { notFound } from "next/navigation";
import { Package } from "lucide-react";
import Link from "next/link";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { QuoteButton } from "@/components/QuoteButton";
import { QuoteForm } from "@/components/QuoteForm";
import { JsonLd, pageGraph, productNode } from "@/lib/schema";
import { getBrand, getCategory, getPlatforms } from "@/lib/catalog";
import { getProduct, getProductsPage, getRelatedProducts } from "@/lib/data";
import { productFaqs } from "@/lib/faqs";
import { productPath, productTitle } from "@/lib/product-view";
import { meta } from "@/lib/page";

type P = { params: Promise<{ category: string; slug: string }> };
export const revalidate = 3600;
export const dynamicParams = true; // 50k+ products render on first request and are then cached
export const generateStaticParams = () => getProductsPage(0, 24).map((p) => ({ category: p.categorySlug, slug: p.slug }));

export async function generateMetadata({ params }: P) {
  const { category, slug } = await params;
  const p = getProduct(category, slug);
  if (!p) return {};
  const m = p.manufacturer !== "Various" ? ` ${p.manufacturer}-referenced` : "";
  return meta(productPath(p), productTitle(p), `${p.shortDescription} ${p.partNumber},${m} ${p.type.toLowerCase()}. Request a quote with your equipment model and quantity; availability is confirmed by Turbospare.`, { tails: [" | Turbospare", " – Request a Quote"], extras: ["Documents confirmed by quote."], modifiedTime: p.updatedAt });
}

const ROW = "grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-3 border-b border-ink-900/20 px-4 py-2.5 last:border-b-0 sm:grid-cols-[12rem_minmax(0,1fr)]";

export default async function ProductPage({ params }: P) {
  const { category, slug } = await params;
  const p = getProduct(category, slug);
  const c = getCategory(category);
  if (!p || !c) notFound();
  const path = productPath(p);
  const title = productTitle(p);
  const brand = getBrand(p.manufacturerSlug);
  const faqs = productFaqs(p, c.name);
  const type = c.types.find((t) => t.slug === p.typeSlug);
  const related = getRelatedProducts(p);
  const platforms = getPlatforms().filter((x) => x.categorySlugs.includes(c.slug)).slice(0, 4);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Products", path: "/products" }, { name: c.name, path: `/products/${c.slug}` }, { name: title, path }];
  const ctx = { productName: p.shortDescription, partNumber: p.partNumber };
  const specs: [string, React.ReactNode][] = [
    ["Part number", <span key="pn" className="pn font-semibold">{p.partNumber}</span>],
    ["Description", p.shortDescription],
    ["Category", <Link key="c" className="link" href={`/products/${c.slug}`}>{c.name}</Link>],
    ["Part type", p.type],
    ["Manufacturer reference", brand ? <Link key="b" className="link" href={`/brands/${brand.slug}`}>{p.manufacturer}</Link> : "Various / to be confirmed"],
    ["Federal supply group / class", <span key="f" className="pn">{p.fsg} / {p.fsc}</span>],
    ...(p.nsn ? ([["NSN", <span key="n" className="pn">{p.nsn}</span>]] as [string, React.ReactNode][]) : []),
    ...(p.cage ? ([["CAGE code", <span key="g" className="pn">{p.cage}</span>]] as [string, React.ReactNode][]) : []),
    ["Material", p.specifications.material],
    ["Weight", p.specifications.weight],
    ["Dimensions", p.specifications.dimensions],
    ["Condition, availability, price", "Confirmed by written quotation"],
  ];

  return (
    <>
      <JsonLd data={pageGraph({ path, name: title, description: p.description, crumbs, faqs, extra: [productNode(p, path, p.type)] })} />
      <PageHero title={title} crumbs={crumbs} intro={`${p.type} in the ${c.name.toLowerCase()} category. ${p.manufacturer !== "Various" ? `Manufacturer reference: ${p.manufacturer}. ` : ""}Quotation-based: we confirm availability, condition and documents for this part number.`}
        aside={<div className="hidden aspect-[16/9] w-72 place-items-center overflow-hidden rounded-[1.5rem] border border-leaf-200 bg-gradient-to-br from-leaf-50 via-white to-leaf-100/80 shadow-sm lg:grid"><span className="grid size-20 place-items-center rounded-2xl border border-leaf-200 bg-white text-leaf-700 shadow-xs"><Package className="size-10" strokeWidth={1.6} aria-hidden /></span></div>}>
        <QuoteButton context={ctx} label="Request a quote for this part" />
        <a href="#quote-form" className="btn btn-outline">Use the inquiry form</a>
      </PageHero>

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
          <div className="article">
            <h2>Product overview</h2>
            <p>{p.shortDescription} <span className="pn">{p.partNumber}</span> is listed in our catalogue under {p.type.toLowerCase()}. {type?.role}</p>
            <p>{c.longDescription[0]}</p>
            <h2 className="mt-10!">Technical information</h2>
            <p>Values below come from the catalogue record. Where a field says “Provided on request”, no verified value is published on this page. Technical data, fitment and certification are confirmed against the manufacturer’s documentation when we quote, and are never assumed from this listing.</p>
            <dl className="titleblock not-prose mt-4!">
              {specs.map(([k, v]) => (<div key={k} className={ROW}><dt className="text-[0.82rem]!">{k}</dt><dd className="min-w-0 break-words">{v}</dd></div>))}
            </dl>
            <h2 className="mt-10!">Applications and compatible equipment</h2>
            <p>Parts in this category are typically requested for:</p>
            <ul>{c.applications.map((a) => <li key={a}>{a}</li>)}</ul>
            <p>Compatible equipment for <span className="pn">{p.partNumber}</span> is not stated on this page because fitment depends on engine or aircraft configuration. Tell us the model and serial number and we will check it.{platforms.length > 0 && <> Related families: {platforms.map((x, i) => <span key={x.slug}>{i > 0 && ", "}<Link className="link" href={`/categories/${x.slug}`}>{x.name}</Link></span>)}.</>}</p>
            <h2 className="mt-10!">What to send with your request</h2>
            <ul>{c.rfqChecklist.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>

          <aside id="quote-form" className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
            <div className="titleblock p-5 sm:p-6">
              <h2 className="text-2xl">Product inquiry form</h2>
              <p className="mb-5 mt-1 text-sm text-muted">The part details below are already filled in.</p>
              <QuoteForm defaultProductName={p.shortDescription} defaultPartNumber={p.partNumber} sourcePath={path} idPrefix={p.id} />
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section border-y border-line bg-white">
          <div className="wrap">
            <h2 className="mb-5">Related {p.type.toLowerCase()}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.id}><Link href={productPath(r)} className="surface-card flex h-full items-center gap-3 p-4"><span className="icon-tile size-10! rounded-xl!"><Package className="size-5" aria-hidden /></span><span className="min-w-0"><span className="pn block font-semibold">{r.partNumber}</span><span className="block truncate text-sm text-muted">{r.shortDescription} · {r.manufacturer}</span></span></Link></li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <FaqSection faqs={faqs} />
      <CtaBand context={ctx} />
    </>
  );
}

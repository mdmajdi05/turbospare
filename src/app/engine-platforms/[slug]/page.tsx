import { notFound } from "next/navigation";
import Link from "next/link";
import { Package } from "lucide-react";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { QuoteButton } from "@/components/QuoteButton";
import { Icon } from "@/components/Icon";
import { JsonLd, pageGraph } from "@/lib/schema";
import { getCategory, getIndustries, getPlatform, getPlatforms } from "@/lib/data";
import { platformFaqs } from "@/lib/faqs";
import { meta } from "@/lib/page";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getPlatforms().map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: P) {
  const p = getPlatform((await params).slug);
  if (!p) return {};
  return meta(`/engine-platforms/${p.slug}`, p.name, p.description, { tails: [" | Turbospare", " – Request a Quote"], extras: ["Fitment is confirmed against manufacturer data."] });
}

export default async function PlatformPage({ params }: P) {
  const p = getPlatform((await params).slug);
  if (!p) notFound();
  const path = `/engine-platforms/${p.slug}`;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Engine platforms", path: "/engine-platforms" }, { name: p.name, path }];
  const faqs = platformFaqs(p, p.name.replace(/ (Gas Turbine|Turbine|Turboprop Engine|Turbofan Engine|Industrial Gas Turbine) Parts$| Parts$/, ""));
  const cats = p.categorySlugs.map(getCategory).filter(Boolean);
  const inds = getIndustries().filter((i) => i.platformSlugs.includes(p.slug));
  const ctx = { productName: p.name };
  return (
    <>
      <JsonLd data={pageGraph({ path, name: p.name, description: p.description, crumbs, faqs })} />
      <PageHero title={p.name} crumbs={crumbs} intro={p.description}>
        <QuoteButton context={ctx} /><Link href="/request-a-quote" className="btn btn-outline">Open the quote form</Link>
      </PageHero>
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
          <div className="article">
            <h2>About this platform</h2>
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
          <div>
            <div className="relative grid aspect-[16/9] place-items-center overflow-hidden rounded-[1.5rem] border border-leaf-200 bg-gradient-to-br from-leaf-50 via-white to-leaf-100/80 shadow-sm">
              <span className="grid size-20 place-items-center rounded-2xl border border-leaf-200 bg-white text-leaf-700 shadow-xs">
                <Package className="size-10" strokeWidth={1.6} aria-hidden />
              </span>
            </div>
            <dl className="titleblock mt-5 text-[0.95rem]">
              {[["Platform group", p.group], ["Manufacturer reference", p.maker]].map(([k, v]) => <div key={k} className="grid grid-cols-[10rem_1fr] gap-3 border-b border-ink-900/20 px-4 py-2.5 last:border-b-0"><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <h3 className="mt-8">Related product categories</h3>
            <ul className="mt-2 space-y-2">{cats.map((c) => <li key={c!.slug}><Link className="link" href={`/products/${c!.slug}`}>{c!.name}</Link></li>)}</ul>
            {inds.length > 0 && (<><h3 className="mt-8">Industries</h3><ul className="mt-2 space-y-2">{inds.map((i) => <li key={i.slug} className="flex items-center gap-2"><Icon name={i.icon} className="size-4 text-leaf-700" /><Link className="link" href={`/industries/${i.slug}`}>{i.name}</Link></li>)}</ul></>)}
          </div>
        </div>
      </section>
      <FaqSection faqs={faqs} />
      <CtaBand context={ctx} />
    </>
  );
}

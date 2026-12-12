import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd, pageGraph, itemListNode } from "@/lib/schema";
import { getBrands } from "@/lib/catalog";
import { BRANDS_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";

export const dynamic = "force-dynamic";

export const metadata = meta("/brands", "Manufacturer Part Number References for Aviation Parts", "Browse part-number references by manufacturer, including GE, Rolls-Royce, Pratt & Whitney, Honeywell and Collins. Turbospare is independent; no affiliation is implied.", { tails: [" | Turbospare"] });
const crumbs = [{ name: "Home", path: "/" }, { name: "Brands", path: "/brands" }];

function shuffleBrands<T>(list: readonly T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function BrandsPage() {
  const brands = shuffleBrands(getBrands());
  return (
    <>
      <JsonLd data={pageGraph({ path: "/brands", name: "Brands and manufacturers", description: "Manufacturer part number references.", pageType: "CollectionPage", crumbs, faqs: BRANDS_FAQS, extra: [itemListNode(brands.map((b) => ({ name: b.name, path: `/brands/${b.slug}` })))] })} />
      <PageHero title="Brands and manufacturer references" crumbs={crumbs} intro="Buyers search by manufacturer and part number, so we organise catalogue listings that way. Turbospare is an independent supplier. Manufacturer names identify part families only and imply no affiliation or authorisation." />
      <section className="section">
        <div className="wrap">
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {brands.map((b) => (
              <li key={b.slug}>
                <Link href={`/brands/${b.slug}`} className="surface-card group flex h-full flex-col p-5 sm:p-6">
                  <span className="flex items-start justify-between gap-4">
                    <span className="icon-tile"><Package className="size-6" aria-hidden /></span>
                    <span className="pn rounded-full bg-ink-50 px-3 py-1.5 text-[0.68rem] font-medium text-muted">{b.partCount} listings</span>
                  </span>
                  <span className="mt-5 block font-display text-xl font-extrabold text-ink-900 group-hover:text-leaf-800">{b.manufacturer}</span>
                  <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">{b.description}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-leaf-800">View references <ArrowUpRight className="size-4" aria-hidden /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <FaqSection faqs={BRANDS_FAQS} />
      <CtaBand />
    </>
  );
}

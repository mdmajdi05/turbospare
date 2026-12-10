import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd, pageGraph, itemListNode } from "@/lib/schema";
import { getPlatforms } from "@/lib/data";
import { PLATFORMS_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";

export const metadata = meta("/engine-platforms", "Gas Turbine & Aircraft Engine Parts by Platform", "Request spare parts for LM2500, LM6000, GE Frame, Solar, PT6A, CFM56, JT8D and T56 engine platforms. Send a part number and engine model for a Turbospare quote.", { tails: [" | Turbospare"] });
const crumbs = [{ name: "Home", path: "/" }, { name: "Engine platforms", path: "/engine-platforms" }];

export default function PlatformsPage() {
  const all = getPlatforms();
  const groups = [...new Set(all.map((p) => p.group))];
  return (
    <>
      <JsonLd data={pageGraph({ path: "/engine-platforms", name: "Engine platforms", description: "Spare parts requests by engine and turbine family.", pageType: "CollectionPage", crumbs, faqs: PLATFORMS_FAQS, extra: [itemListNode(all.map((p) => ({ name: p.name, path: `/engine-platforms/${p.slug}` })))] })} />
      <PageHero title="Spare parts by engine and turbine platform" crumbs={crumbs} intro="Operators think in engine families, so we organise requests that way. Pick a platform to see the part groups buyers request most and the details needed for a quote." />
      <section className="section">
        <div className="wrap space-y-12">
          {groups.map((g) => (
            <div key={g}>
              <h2 className="mb-5">{g}</h2>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {all.filter((p) => p.group === g).map((p) => (
                  <li key={p.slug}>
                    <Link href={`/engine-platforms/${p.slug}`} className="surface-card group flex h-full flex-col overflow-hidden">
                      <span className="relative grid aspect-[16/9] w-full place-items-center overflow-hidden border-b border-line bg-gradient-to-br from-leaf-50 via-white to-leaf-100/80">
                        <span className="grid size-16 place-items-center rounded-2xl border border-leaf-200 bg-white text-leaf-700 shadow-xs transition-transform duration-300 group-hover:scale-105 group-hover:border-leaf-500 group-hover:text-leaf-800">
                          <Package className="size-8" strokeWidth={1.6} aria-hidden />
                        </span>
                        <span className="absolute left-3 top-3 rounded-full border border-leaf-200 bg-white/95 px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-wide text-leaf-800 backdrop-blur-sm">{p.group}</span>
                      </span>
                      <span className="flex flex-1 flex-col p-5">
                        <h3 className="group-hover:text-leaf-800">{p.name}</h3>
                        <p className="mt-1 flex-1 text-sm text-muted">{p.maker}</p>
                        <span className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-leaf-800">View platform <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden /></span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <FaqSection faqs={PLATFORMS_FAQS} />
      <CtaBand />
    </>
  );
}

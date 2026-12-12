import Link from "next/link";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { Icon } from "@/components/Icon";
import { JsonLd, pageGraph, itemListNode } from "@/lib/schema";
import { getIndustries } from "@/lib/catalog";
import { INDUSTRIES_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";

export const metadata = meta("/industries", "Industries We Serve: Aviation, Power, Oil & Gas", "Spare parts quotations for power generation, oil and gas, marine, commercial aviation, rotorcraft, business aviation and government supply buyers.", { tails: [" | Turbospare"] });
const crumbs = [{ name: "Home", path: "/" }, { name: "Industries", path: "/industries" }];

export default function IndustriesPage() {
  const inds = getIndustries();
  return (
    <>
      <JsonLd data={pageGraph({ path: "/industries", name: "Industries we serve", description: "Industries supported by Turbospare.", pageType: "CollectionPage", crumbs, faqs: INDUSTRIES_FAQS, extra: [itemListNode(inds.map((i) => ({ name: i.name, path: `/industries/${i.slug}` })))] })} />
      <PageHero title="Industries we serve" crumbs={crumbs} intro="An airline and a gas-plant operator both need the right part, but they ask different questions about paperwork, timing and risk. Each industry page sets out what to include in a request." />
      <section className="section">
        <div className="wrap">
          <ul className="grid gap-4 md:grid-cols-2">
            {inds.map((i) => (
              <li key={i.slug}>
                <Link href={`/industries/${i.slug}`} className="surface-card group flex h-full gap-4 p-6">
                  <span className="icon-tile"><Icon name={i.icon} className="size-6" /></span>
                  <span><span className="block font-display text-xl font-semibold group-hover:text-leaf-800">{i.name}</span><span className="mt-1 block text-[0.95rem] text-muted">{i.description}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <FaqSection faqs={INDUSTRIES_FAQS} />
      <CtaBand />
    </>
  );
}

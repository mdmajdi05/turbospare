import Link from "next/link";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { Icon } from "@/components/Icon";
import { JsonLd, pageGraph } from "@/lib/schema";
import { getFsgCategories } from "@/lib/catalog";
import { FSG_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";

export const metadata = meta("/federal-supply-groups", "Federal Supply Groups & FSC Codes for Aviation Parts", "Understand FSG and FSC classification codes and the NSN structure, and see which supply groups cover engine, hydraulic, valve and electrical parts.", { tails: [" | Turbospare"] });
const crumbs = [{ name: "Home", path: "/" }, { name: "Federal supply groups", path: "/federal-supply-groups" }];

export default function FsgPage() {
  const groups = getFsgCategories();
  return (
    <>
      <JsonLd data={pageGraph({ path: "/federal-supply-groups", name: "Federal supply groups", description: "FSG and FSC classification of aviation parts.", crumbs, faqs: FSG_FAQS })} />
      <PageHero title="Federal supply groups and classes" crumbs={crumbs} intro="Government cataloguing sorts every item into a supply group and class. Knowing where a part sits helps you read an NSN and describe a request." />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-14">
          <ul className="divide-y divide-line border-y border-line bg-white">
            {groups.map((g) => (
              <li key={g.id} className="grid grid-cols-[2rem_1fr] gap-4 p-4 sm:grid-cols-[2rem_1fr_auto] sm:p-5">
                <span className="text-leaf-700"><Icon name={g.icon} className="size-6" /></span>
                <div><h2 className="text-xl">FSG {g.fsg}: {g.name}</h2><p className="mt-1 text-[0.95rem] text-muted">{g.description}</p></div>
                <p className="pn col-start-2 text-xs text-ink-700 sm:col-start-3">e.g. FSC {g.fsc}<br />{g.partCount} listings</p>
              </li>
            ))}
          </ul>
          <div className="article">
            <h2>How an NSN is built</h2>
            <p>A national stock number has 13 digits in a 4-2-3-4 pattern. The first four digits are the federal supply class. The next two identify the national codification bureau. The final seven are a serial number for the item. The last nine digits together form the national item identification number.</p>
            <p>An NSN describes an item by function and characteristics, not by one manufacturer, so several part numbers can sit under one NSN. When you send an NSN, add the manufacturer part number and CAGE code if you have them. Our guide to <Link className="link" href="/blog/nsn-cage-code-and-part-number-explained">NSN, CAGE code and part number</Link> goes into more detail.</p>
            <p>Class codes in the catalogue are sample classifications for browsing and should be checked against the official cataloguing record for any procurement decision.</p>
          </div>
        </div>
      </section>
      <FaqSection faqs={FSG_FAQS} />
      <CtaBand />
    </>
  );
}

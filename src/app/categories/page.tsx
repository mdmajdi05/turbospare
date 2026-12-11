import { FileText, PackageCheck, Search, ShieldCheck } from "lucide-react";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { CategoryBrowser, type BrowserGroup } from "@/components/CategoryBrowser";
import { JsonLd, pageGraph, itemListNode } from "@/lib/schema";
import { getCategoryGroups, getProductsByCategories } from "@/lib/data";
import { CATEGORIES_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";

export const metadata = meta(
  "/categories",
  "Turbine & Aircraft Spare Parts by Category",
  "Browse gas turbine, aircraft engine, control, rotating and procurement spare part categories. Pick a platform or part group, then request a quote from Turbospare.",
  { tails: [" | Turbospare"] },
);
const crumbs = [{ name: "Home", path: "/" }, { name: "Categories", path: "/categories" }];

const STEPS = [
  { icon: Search, title: "Find the category", text: "Pick a platform, part group or procurement route, or search by part number." },
  { icon: ShieldCheck, title: "We check the part", text: "Part number, equipment model and configuration are checked against manufacturer data." },
  { icon: FileText, title: "Receive a written quote", text: "Availability, condition, documentation and terms are confirmed for that part number." },
  { icon: PackageCheck, title: "Confirm the order", text: "Approve the quote, send your purchase order and agree shipping and export paperwork." },
];

export default function CategoriesPage() {
  const groups = getCategoryGroups();
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const browser: BrowserGroup[] = groups.map((g) => ({
    id: g.id,
    name: g.name,
    subtitle: g.subtitle,
    asCards: g.asCards,
    items: g.items.map((p) => ({ slug: p.slug, name: p.name, description: p.description, features: p.features, partCount: getProductsByCategories(p.categorySlugs.join(",")).length, icon: p.icon })),
  }));

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: "/categories",
          name: "Categories",
          description: "Turbine and aircraft spare parts by category.",
          pageType: "CollectionPage",
          crumbs,
          faqs: CATEGORIES_FAQS,
          extra: [itemListNode(groups.flatMap((g) => g.items).map((p) => ({ name: p.name, path: `/categories/${p.slug}` })))],
        })}
      />
      <PageHero
        title="Turbine and aircraft spare parts by category"
        crumbs={crumbs}
        intro="Choose a gas turbine platform, a part group or a procurement route. Each category lists the part numbers buyers request most and lets you send a quote request with the part details already filled in."
        aside={
          <dl className="flex gap-4">
            {[[String(total), "Categories"], [String(groups.length), "Groups"]].map(([n, l]) => (
              <div key={l} className="titleblock min-w-28 px-5 py-4 text-center">
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-3xl font-extrabold text-leaf-700">{n}</dd>
                <p aria-hidden className="text-sm font-semibold text-muted">{l}</p>
              </div>
            ))}
          </dl>
        }
      />

      <section className="section">
        <div className="wrap">
          <CategoryBrowser groups={browser} />
        </div>
      </section>

      <section className="section border-y border-line bg-white" aria-labelledby="process-h">
        <div className="wrap">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow mb-2">How it works</p>
            <h2 id="process-h">From part number to purchase order</h2>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="surface-card p-5 sm:p-6">
                <span className="flex items-center gap-3">
                  <span className="icon-tile">
                    <s.icon className="size-6" strokeWidth={1.6} aria-hidden />
                  </span>
                  <span className="font-display text-sm font-extrabold uppercase tracking-[0.14em] text-leaf-700">Step {i + 1}</span>
                </span>
                <h3 className="mt-4">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="browse-h">
        <div className="wrap">
          <div className="mb-6 max-w-2xl">
            <p className="eyebrow mb-2">Browse by group</p>
            <h2 id="browse-h">Jump to a group</h2>
          </div>
          <ul className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <li key={g.id}>
                <a
                  href={`#${g.id}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink-800 shadow-sm transition-colors hover:border-leaf-500 hover:bg-leaf-50 hover:text-leaf-800"
                >
                  {g.name}
                  <span className="rounded-full bg-leaf-50 px-2 py-0.5 text-xs font-bold text-leaf-800">{g.items.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqSection faqs={CATEGORIES_FAQS} />
      <CtaBand title="Can't find what you need?" text="Send the part number, NSN, CAGE code or equipment model. The catalogue is a starting point, not a limit, and we will check whether the part can be sourced." />
    </>
  );
}

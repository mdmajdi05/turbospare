import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { QuoteButton } from "@/components/QuoteButton";
import { JsonLd, pageGraph } from "@/lib/schema";
import { getCategory, getIndustries, getIndustry, getPlatform } from "@/lib/data";
import { industryFaqs } from "@/lib/faqs";
import { meta } from "@/lib/page";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getIndustries().map((i) => ({ slug: i.slug }));

export async function generateMetadata({ params }: P) {
  const i = getIndustry((await params).slug);
  if (!i) return {};
  return meta(`/industries/${i.slug}`, `${i.name} Spare Parts Quotes`, i.description, { tails: [" | Turbospare", " Supplier"], extras: ["Quotes state condition and documents."] });
}

export default async function IndustryPage({ params }: P) {
  const i = getIndustry((await params).slug);
  if (!i) notFound();
  const path = `/industries/${i.slug}`;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Industries", path: "/industries" }, { name: i.name, path }];
  const cats = i.categorySlugs.map(getCategory).filter(Boolean);
  const plats = i.platformSlugs.map(getPlatform).filter(Boolean);
  const faqs = industryFaqs(i, plats.map((p) => p!.name), cats.map((c) => c!.name));
  const ctx = { productName: `${i.name} spare parts` };
  return (
    <>
      <JsonLd data={pageGraph({ path, name: `${i.name} spare parts`, description: i.description, crumbs, faqs })} />
      <PageHero title={`${i.name} spare parts`} crumbs={crumbs} intro={i.description}>
        <QuoteButton context={ctx} /><Link href="/request-a-quote" className="btn btn-outline">Open the quote form</Link>
      </PageHero>
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-14">
          <div className="article">
            <h2>How we support {i.name.toLowerCase()} buyers</h2>
            <p>{i.longDescription}</p>
            <p>{i.rfqNote}</p>
            <h3 className="mt-8!">Parts commonly requested</h3>
            <ul>{i.keyParts.map((k) => <li key={k}>{k}</li>)}</ul>
            <p>These are request themes, not a statement of stock. Each part number is checked and quoted individually, with condition and documents stated in writing.</p>
          </div>
          <div className="space-y-8">
            <div className="titleblock p-5"><h2 className="text-xl">Relevant product categories</h2><ul className="mt-3 space-y-2">{cats.map((c) => <li key={c!.slug}><Link className="link" href={`/products/${c!.slug}`}>{c!.name}</Link></li>)}</ul></div>
            {plats.length > 0 && <div className="titleblock p-5"><h2 className="text-xl">Related engine platforms</h2><ul className="mt-3 space-y-2">{plats.map((p) => <li key={p!.slug}><Link className="link" href={`/engine-platforms/${p!.slug}`}>{p!.name}</Link></li>)}</ul></div>}
          </div>
        </div>
      </section>
      <FaqSection faqs={faqs} />
      <CtaBand context={ctx} />
    </>
  );
}

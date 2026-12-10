import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd, pageGraph } from "@/lib/schema";
import { ABOUT_FAQS, HOME_FAQS, PRODUCTS_FAQS, QUALITY_FAQS, QUOTE_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";

export const metadata = meta("/faq", "FAQ: Quotes, Parts, Documents & Ordering | Turbospare", "Answers about requesting quotes, part identification, documentation and working with Turbospare for aircraft and turbine spare parts.", { tails: [] });
const crumbs = [{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }];
const GROUPS = [["Working with Turbospare", HOME_FAQS], ["Requesting a quote", QUOTE_FAQS], ["Parts and catalogue", PRODUCTS_FAQS], ["Quality and documents", QUALITY_FAQS], ["About the company", ABOUT_FAQS]] as const;

export default function FaqPage() {
  return (
    <>
      <JsonLd data={pageGraph({ path: "/faq", name: "Frequently asked questions", description: "Answers for buyers of aircraft and turbine spare parts.", pageType: "WebPage", crumbs, faqs: GROUPS.flatMap(([, f]) => [...f]) })} />
      <PageHero title="Frequently asked questions" crumbs={crumbs} intro="Five topics, five answers each. Page-specific questions appear on the relevant product, platform, brand and industry pages." />
      {GROUPS.map(([title, faqs], i) => <FaqSection key={title} faqs={[...faqs]} title={title} id={`faq-${i}`} />)}
      <CtaBand />
    </>
  );
}

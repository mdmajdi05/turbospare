import { PageHero } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { QuoteForm } from "@/components/QuoteForm";
import { JsonLd, pageGraph } from "@/lib/schema";
import { QUOTE_FAQS } from "@/lib/faqs";
import { SITE } from "@/lib/site";
import { meta } from "@/lib/page";

export const metadata = meta("/request-a-quote", "Request a Quote for Aircraft & Turbine Parts", "Send a part number, equipment model and quantity to Turbospare. Choose a quote, bulk order, availability or technical inquiry. Written quotations, no obligation.", { tails: [] });
const crumbs = [{ name: "Home", path: "/" }, { name: "Request a quote", path: "/request-a-quote" }];

export default function QuotePage() {
  return (
    <>
      <JsonLd data={pageGraph({ path: "/request-a-quote", name: "Request a quote", description: "Quotation and inquiry form.", crumbs, faqs: QUOTE_FAQS })} />
      <PageHero title="Request a quote" crumbs={crumbs} intro="Tell us what you need. We reply in writing with the part offered, its condition, documents, lead time and terms. A request is an enquiry, not an order." />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <div className="titleblock p-5 sm:p-8">
            <h2 className="text-2xl">Quote and inquiry form</h2>
            <p className="mb-6 mt-1 text-sm text-muted">Fields marked * are required.</p>
            <QuoteForm sourcePath="/request-a-quote" />
          </div>
          <aside className="article text-[0.97rem]">
            <h2 className="text-xl">What happens next</h2>
            <ol className="list-decimal pl-5"><li>The form opens a pre-filled Gmail message to {SITE.email}.</li><li>Check the draft, attach any file and press Send.</li><li>Our team checks sourcing and replies by email.</li><li>You review the written quotation and decide.</li></ol>
            <h3>Bulk or multi-line requests</h3>
            <p>Mention bulk requirements in the details field and attach your spreadsheet (part number, description, equipment, quantity, condition and documents) directly in Gmail before sending.</p>
            <h3>Prefer to call?</h3>
            <p><a className="link" href={`tel:${SITE.phoneHref}`}>{SITE.phone}</a></p>
          </aside>
        </div>
      </section>
      <FaqSection faqs={QUOTE_FAQS} />
    </>
  );
}

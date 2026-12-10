import { Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { QuoteForm } from "@/components/QuoteForm";
import { JsonLd, pageGraph } from "@/lib/schema";
import { CONTACT_FAQS } from "@/lib/faqs";
import { ADDRESS_LINE, MAPS_URL, SITE } from "@/lib/site";
import { meta } from "@/lib/page";

export const metadata = meta("/contact", "Contact Turbospare Sales | Houston, Texas", `Contact the Turbospare sales team in Houston, Texas by phone ${SITE.phone}, email ${SITE.email} or the inquiry form for aircraft and turbine spare parts.`, { tails: [] });
const crumbs = [{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }];

export default function ContactPage() {
  return (
    <>
      <JsonLd data={pageGraph({ path: "/contact", name: "Contact Turbospare", description: "Contact the Turbospare sales team.", pageType: "ContactPage", crumbs, faqs: CONTACT_FAQS })} />
      <PageHero title="Contact the sales team" crumbs={crumbs} intro="Call, email or use the form. The more complete your first message, the faster we can check sourcing and reply." />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
          <div>
            <h2>Reach us directly</h2>
            <address className="mt-5 space-y-5 not-italic">
              <p className="flex gap-3"><MapPin className="mt-1 size-5 shrink-0 text-leaf-700" aria-hidden /><span><span className="block font-semibold">Office</span><a className="link" href={MAPS_URL} target="_blank" rel="noopener noreferrer">{ADDRESS_LINE}</a></span></p>
              <p className="flex gap-3"><Phone className="mt-1 size-5 shrink-0 text-leaf-700" aria-hidden /><span><span className="block font-semibold">Phone</span><a className="link" href={`tel:${SITE.phoneHref}`}>{SITE.phone}</a></span></p>
              <p className="flex gap-3"><Mail className="mt-1 size-5 shrink-0 text-leaf-700" aria-hidden /><span><span className="block font-semibold">Sales email</span><a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a></span></p>
            </address>
            <div className="article mt-8 text-[0.97rem]">
              <h3>What to include</h3>
              <ul><li>Part number, with any dash number or suffix</li><li>Engine, turbine or aircraft model</li><li>Quantity, condition and documents required</li><li>Delivery location and need-by date</li></ul>
              <p>For an aircraft-on-ground requirement, select Contact Sales Team, write AOG in the message and call us as well. For technical questions, include the manual reference so that we can check the right configuration.</p>
            </div>
          </div>
          <div className="titleblock p-5 sm:p-7">
            <h2 className="text-2xl">Send an inquiry</h2>
            <p className="mb-5 mt-1 text-sm text-muted">Opens a pre-filled message to our sales team in Gmail.</p>
            <QuoteForm defaultInquiryType="Contact Sales Team" sourcePath="/contact" submitLabel="Continue to Gmail" />
          </div>
        </div>
      </section>
      <FaqSection faqs={CONTACT_FAQS} />
    </>
  );
}

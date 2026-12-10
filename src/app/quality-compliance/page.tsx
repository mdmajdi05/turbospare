import Link from "next/link";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd, pageGraph } from "@/lib/schema";
import { QUALITY_FAQS } from "@/lib/faqs";
import { SITE } from "@/lib/site";
import { meta } from "@/lib/page";

export const metadata = meta("/quality-compliance", "Quality, Traceability & Documentation | Turbospare", "How Turbospare handles part identification, condition, release documents and traceability for aircraft and turbine spare parts. Ask for our capability statement.", { tails: [] });
const crumbs = [{ name: "Home", path: "/" }, { name: "Quality & compliance", path: "/quality-compliance" }];

const DOCS = [
  ["Certificate of conformance", "States that a part conforms to a specified standard or order. Common for new hardware and consumables."],
  ["Authorised release certificate", "For aircraft parts, usually FAA Form 8130-3 or EASA Form 1, issued by an approved organisation."],
  ["Overhaul or repair report", "Records the work done on a repairable component, including parts replaced."],
  ["Test or inspection record", "Shows the results of functional testing or inspection against manufacturer limits."],
  ["Traceability records", "Document the chain of custody back to manufacture. Essential for life-limited parts."],
];

export default function QualityPage() {
  return (
    <>
      <JsonLd data={pageGraph({ path: "/quality-compliance", name: "Quality and compliance", description: "Documentation and traceability practice.", crumbs, faqs: QUALITY_FAQS })} />
      <PageHero title="Quality, traceability and documentation" crumbs={crumbs} intro="In aviation and power generation, a part is only as good as the evidence behind it. This page explains how we handle identification, condition and paperwork." />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <div className="article">
            <h2>Our approach: say what the part is, and prove it</h2>
            <p>Every quotation from Turbospare names the part number offered, its condition and the documents that will accompany it. We do not use vague terms such as “genuine” or “certified” without saying what they refer to. If a requirement cannot be met, the reply says so.</p>
            <h2 className="mt-10!">Identification before quotation</h2>
            <p>We compare the part number you send with the equipment model, any serial number, the NSN or CAGE code, and the manual reference. When these point to different items, for example because a part number has been superseded, we raise it before a quotation is issued. Read more in our guide to <Link className="link" href="/blog/nsn-cage-code-and-part-number-explained">NSN, CAGE code and part number</Link>.</p>
            <h2 className="mt-10!">Condition and release documents</h2>
            <p>Condition terms such as new, overhauled and serviceable are not defined identically by every supplier, so we state what we mean in the quotation. The paperwork buyers most often ask for is listed on the right. Which documents can accompany a particular part is confirmed per part, and we recommend that you state your requirement in the request. Our article on <Link className="link" href="/blog/new-overhauled-serviceable-aircraft-part-condition-and-release-documents">condition and release documents</Link> explains the terms.</p>
            <h2 className="mt-10!">Traceability</h2>
            <p>For life-limited and flight-critical parts, ask for traceability to the manufacturer before you order. A part with an unclear history can be difficult to accept into service, and it is far cheaper to find a gap before purchase than at incoming inspection.</p>
            <h2 className="mt-10!">Regulatory and export compliance</h2>
            <p>Your regulator and your own quality system decide which documents you can accept, and we ask you to state them. Many aerospace parts are subject to export controls. Destination, end use and end user are discussed before any order proceeds, and shipping documents are prepared for each shipment.</p>
            <h2 className="mt-10!">Company credentials</h2>
            <p>We publish company credentials on this website only once they are verified. To receive our current capability statement and any quality-system documentation, email <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
          </div>
          <aside>
            <h2 className="text-xl">Documents buyers commonly request</h2>
            <dl className="titleblock mt-3">
              {DOCS.map(([t, d]) => <div key={t} className="border-b border-ink-900/20 p-4 last:border-b-0"><dt className="text-[0.95rem]! font-semibold text-ink-900!">{t}</dt><dd className="mt-1 text-[0.93rem] text-muted">{d}</dd></div>)}
            </dl>
          </aside>
        </div>
      </section>
      <FaqSection faqs={QUALITY_FAQS} />
      <CtaBand title="Tell us the documents you need" text="State the release certificate, traceability and condition requirements in your request. We confirm what can be provided before you commit." />
    </>
  );
}

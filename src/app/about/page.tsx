import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Compass, FileCheck2, Globe, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { PageHero, CtaBand, SectionHead } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { QuoteButton } from "@/components/QuoteButton";
import { JsonLd, pageGraph } from "@/lib/schema";
import { ABOUT_FAQS } from "@/lib/faqs";
import { ADDRESS_LINE, MAPS_URL, SITE } from "@/lib/site";
import { getCategories, getPlatforms } from "@/lib/data";
import { meta } from "@/lib/page";

export const metadata = meta(
  "/about",
  "About Turbospare | Aviation & Turbine Parts Supplier",
  `Turbospare is an independent Houston, Texas supplier handling quotation requests for aircraft engine, airframe and gas turbine spare parts for buyers worldwide.`,
  { tails: [] },
);
const crumbs = [{ name: "Home", path: "/" }, { name: "About", path: "/about" }];

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Independent & unbiased",
    text: "We are not a manufacturer and do not claim OEM affiliation. Every quote reflects verified availability and clearly states the source.",
  },
  {
    icon: Compass,
    title: "Identifier-first sourcing",
    text: "Part numbers, NSNs, CAGE codes and equipment models are cross-checked before quoting—if identifiers conflict, we flag it early.",
  },
  {
    icon: FileCheck2,
    title: "Written documentation",
    text: "Condition terms, release certificates (FAA 8130-3, EASA Form 1, CoC) and traceability are confirmed in writing on every quote.",
  },
  {
    icon: Globe,
    title: "Global delivery from Houston",
    text: "Supporting MROs, operators, power plants, oil & gas, and marine teams worldwide with tailored shipping and export compliance.",
  },
];

const WORKFLOW = [
  ["01", "Direct human review", "Every RFQ is checked by a specialist—no automated guesses or generic catalogue pricing."],
  ["02", "Cross-manual verification", "We match dash numbers, supersessions and configurations against the equipment model you supply."],
  ["03", "Clear written quotation", "Receive exact part number offered, condition, available certificates, lead time and commercial terms."],
  ["04", "Buyer-controlled commitment", "An order moves forward only after you inspect and approve the written quotation."],
];

export default function AboutPage() {
  const categoryCount = getCategories().length;
  const platformCount = getPlatforms().length;

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: "/about",
          name: "About Turbospare",
          description: "About Turbospare, a Houston-based supplier of aircraft and turbine spare parts.",
          pageType: "AboutPage",
          crumbs,
          faqs: ABOUT_FAQS,
        })}
      />

      <PageHero
        title="About Turbospare"
        crumbs={crumbs}
        intro="We help maintenance, procurement and engineering teams find the right aircraft and turbine spare part, and tell them plainly what can and cannot be sourced."
        aside={
          <div className="titleblock w-full border-leaf-200 bg-gradient-to-br from-leaf-50 via-white to-leaf-100/70 p-6 text-ink-900 lg:w-80">
            <p className="eyebrow text-leaf-700">At a glance</p>
            <dl className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-leaf-200 bg-white p-3 shadow-xs">
                <dt className="text-muted">Categories</dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-leaf-700">{categoryCount}</dd>
              </div>
              <div className="rounded-xl border border-leaf-200 bg-white p-3 shadow-xs">
                <dt className="text-muted">Engine families</dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-leaf-700">{platformCount}</dd>
              </div>
              <div className="col-span-2 rounded-xl border border-leaf-200 bg-white p-3 shadow-xs">
                <dt className="text-muted">Headquarters</dt>
                <dd className="mt-1 font-semibold text-ink-900">Houston, Texas · Worldwide RFQ</dd>
              </div>
            </dl>
          </div>
        }
      >
        <QuoteButton />
        <Link href="/request-a-quote" className="btn btn-outline">
          Open the quote form
        </Link>
      </PageHero>

      <section className="section border-b border-line bg-white">
        <div className="wrap">
          <SectionHead
            eyebrow="Our principles"
            title="Built for high-consequence procurement"
            intro="Aircraft and gas turbine components require precision before purchase—not guesswork."
          />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {HIGHLIGHTS.map((item) => {
              const ItemIcon = item.icon;
              return (
                <div key={item.title} className="surface-card flex h-full flex-col p-6">
                  <span className="icon-tile">
                    <ItemIcon className="size-6" strokeWidth={1.6} aria-hidden />
                  </span>
                  <h3 className="mt-4">{item.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-16">
          <div className="space-y-6">
            <div className="surface-card p-6 sm:p-8">
              <p className="eyebrow mb-2">Overview</p>
              <h2>What Turbospare does</h2>
              <div className="article mt-4">
                <p>
                  Turbospare is a quotation-based supplier of spare parts for aircraft, aircraft engines and gas turbines. Buyers send us a part number, an NSN or a description of the equipment, and we come back with a written quotation that says what part is offered, in what condition, with which documents and on what terms.
                </p>
                <p>
                  We work from an office in Houston, Texas, and we accept requests from buyers in any country. Our customers include maintenance organisations, operators, lessors and procurement teams in aviation, power generation, oil and gas, marine and industrial service.
                </p>
              </div>
            </div>

            <div className="surface-card p-6 sm:p-8">
              <p className="eyebrow mb-2">Methodology</p>
              <h2>How we are different from a catalogue shop</h2>
              <div className="article mt-4">
                <p>
                  Aircraft and turbine parts are not retail goods. Two parts with similar numbers can be unsuitable for the same engine, and an unsuitable part can cost far more in downtime than it saves in price. For that reason there is no cart on this website and no price list. Every request is read by a person, compared with the identifiers you provide and answered individually.
                </p>
                <p>
                  If we cannot identify a part from the details given, we ask. If two identifiers conflict, we say so before quoting. If we cannot meet your documentation requirement, we tell you at the start rather than after you have committed.
                </p>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {WORKFLOW.map(([num, title, desc]) => (
                  <div key={num} className="rounded-xl border border-line bg-ink-50/70 p-4">
                    <span className="pn text-xs font-bold text-leaf-700">{num}</span>
                    <p className="mt-1 font-display font-bold text-ink-900">{title}</p>
                    <p className="mt-1 text-sm text-muted">{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="surface-card p-6">
                <h3>What we do not claim</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
                  Turbospare is an independent supplier. We are not a manufacturer, and this website does not claim that we are an authorised distributor of any manufacturer. Manufacturer names and part numbers are used to identify parts, and they remain the property of their owners. Where a particular part is offered through an approved source or with a particular certificate, the quotation says so, and you can check it against your own requirements.
                </p>
              </div>
              <div className="surface-card p-6">
                <h3>Who we work with</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
                  Our request categories span{" "}
                  <Link className="link" href="/products">
                    thirteen product groups
                  </Link>
                  , from engine hot-section parts to landing gear and consumables, and cover{" "}
                  <Link className="link" href="/engine-platforms">
                    twelve engine and turbine families
                  </Link>
                  . The{" "}
                  <Link className="link" href="/industries">
                    industry pages
                  </Link>{" "}
                  explain what each sector tends to ask for. For documentation, see our{" "}
                  <Link className="link" href="/quality-compliance">
                    quality and compliance
                  </Link>{" "}
                  page.
                </p>
              </div>
            </div>

            <div className="rounded-panel border border-leaf-200 bg-gradient-to-br from-leaf-50 via-white to-ink-50 p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="flex items-center gap-2">
                    <CheckCircle2 className="size-5 text-leaf-700" aria-hidden />
                    Getting started
                  </h3>
                  <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-muted">
                    Send a part number, the equipment model and the quantity. Not sure what to include? Review our{" "}
                    <Link className="link" href="/blog/how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts">
                      RFQ checklist
                    </Link>{" "}
                    or call{" "}
                    <a className="link" href={`tel:${SITE.phoneHref}`}>
                      {SITE.phone}
                    </a>
                    .
                  </p>
                </div>
                <Link href="/request-a-quote" className="btn btn-primary shrink-0">
                  Request a quote <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>

          <aside className="h-fit space-y-6 lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-[1.25rem] border border-leaf-200 bg-gradient-to-br from-leaf-50 via-white to-leaf-100/70 p-6 text-ink-900 shadow-sm">
              <div aria-hidden className="pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-leaf-500/15 blur-2xl" />
              <p className="eyebrow text-leaf-700">Houston Office</p>
              <h2 className="mt-1 text-xl text-ink-900">Company details</h2>
              <dl className="mt-5 space-y-4 text-[0.95rem]">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Trading name</dt>
                  <dd className="mt-1 font-semibold text-ink-900">Turbospare</dd>
                </div>
                <div className="flex gap-2.5">
                  <MapPin className="mt-1 size-4 shrink-0 text-leaf-700" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Office</dt>
                    <dd className="mt-1">
                      <a className="link" href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                        {ADDRESS_LINE}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <Phone className="mt-1 size-4 shrink-0 text-leaf-700" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Phone</dt>
                    <dd className="mt-1">
                      <a className="link" href={`tel:${SITE.phoneHref}`}>
                        {SITE.phone}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <Mail className="mt-1 size-4 shrink-0 text-leaf-700" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Sales email</dt>
                    <dd className="mt-1">
                      <a className="link break-all" href={`mailto:${SITE.email}`}>
                        {SITE.email}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
              <QuoteButton className="mt-6 w-full" />
            </div>

            <div className="titleblock p-5 text-[0.95rem]">
              <h3 className="text-lg">Quick navigation</h3>
              <ul className="mt-3 space-y-2.5">
                {[
                  ["/products", "Browse 13 product categories"],
                  ["/engine-platforms", "Explore 12 engine platforms"],
                  ["/quality-compliance", "Quality & traceability practice"],
                  ["/contact", "Contact the sales team"],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="group flex items-center justify-between rounded-lg border border-line bg-ink-50/50 px-3 py-2 font-semibold text-ink-900 transition-colors hover:border-leaf-500 hover:bg-leaf-50 hover:text-leaf-800">
                      <span>{label}</span>
                      <ArrowUpRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-leaf-700" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <FaqSection faqs={ABOUT_FAQS} />
      <CtaBand />
    </>
  );
}

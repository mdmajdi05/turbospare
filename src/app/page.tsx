import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Compass, FileCheck2, Gem, Globe, Package, Search, Wrench,Phone,MapPin, Mail} from "lucide-react";
import { QuoteButton } from "@/components/QuoteButton";
import { FaqSection } from "@/components/FaqSection";
import { CtaBand, SectionHead } from "@/components/Layout";
import { Icon } from "@/components/Icon";
import { JsonLd, pageGraph, itemListNode } from "@/lib/schema";
import { getCategoryCardStyle } from "@/lib/category-styles";
import { getCategories, getIndustries, getPlatforms, getPosts, getProductCount } from "@/lib/catalog";
import { HOME_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";
import { ContactWidget } from "@/components/ContactWidget";
import { ADDRESS_LINE, SITE } from "@/lib/site";


export const metadata = meta(
  "/",
  "Aircraft & Turbine Spare Parts Supplier | Turbospare",
  "Turbospare quotes aircraft engine, gas turbine and airframe spare parts from Houston, Texas. Send a part number, NSN or equipment model for a written quotation.",
  { tails: [] },
);

const STEPS = [
  ["Send the part details", "Part number, equipment model, quantity, condition and documents required. An NSN, CAGE code or drawing number also works."],
  ["We check sourcing", "Your request is compared with manufacturer identifiers and our sourcing channels. If identifiers conflict, we tell you before quoting."],
  ["You receive a written quotation", "It states the part number offered, condition, documentation, quantity, lead time and commercial terms."],
  ["You decide", "An order proceeds only after you accept the quotation. Shipping and export documents are agreed per order."],
];

const PILLARS = [
  {
    icon: Compass,
    title: "Product sourcing",
    text: "We compare each request with manufacturer identifiers before we look for a source. That means fewer wrong-part surprises and a clear answer when a part cannot be sourced as described.",
  },
  {
    icon: FileCheck2,
    title: "Quality and documentation",
    text: "Condition and documents are stated in every quotation. If a release certificate, test record or traceability file is required, say so in the request and we confirm what is available before you commit.",
  },
  {
    icon: Wrench,
    title: "Procurement and technical support",
    text: "Our sales team can help you read a part number, check a supersession or structure a bulk list. Technical decisions on fitment remain with your maintenance organisation and the manufacturer's data.",
  },
  {
    icon: Globe,
    title: "Global supply",
    text: "We quote for buyers around the world from our Houston office. Shipping method, export documentation and any export-control steps are agreed for each order and depend on the part and destination.",
  },
];

export default function HomePage() {
  const cats = getCategories();
  const platforms = getPlatforms().slice(0, 4);
  const industries = getIndustries();
  const posts = getPosts().slice(0, 3);
  const total = getProductCount();

  return (
    <>
      <div className="border-b border-line bg-white text-[0.82rem] font-medium text-ink-700">
        <address className="wrap flex flex-col items-center gap-x-8 gap-y-1.5 py-2.5 not-italic sm:flex-row sm:flex-wrap sm:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5">
            <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-leaf-700">
              <Mail className="size-4 text-leaf-700" aria-hidden />
              <span className="break-all">{SITE.email}</span>
            </a>
            <a href={`tel:${SITE.phoneHref}`} className="inline-flex items-center gap-2 transition-colors hover:text-leaf-700">
              <Phone className="size-4 text-leaf-700" aria-hidden />
              {SITE.phone}
            </a>
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_LINE)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-start gap-2 text-center transition-colors hover:text-leaf-700 sm:items-center sm:text-left"
          >
            <MapPin className="mt-0.5 size-4 shrink-0 text-leaf-700 sm:mt-0" aria-hidden />
            {ADDRESS_LINE}
          </a>
        </address>
      </div>
      <JsonLd data={pageGraph({
        path: "/", home: true, name: "Turbospare – Aircraft & Turbine Spare Parts Supplier",
        description: "Quotation-based supplier of aircraft, aircraft engine and gas turbine spare parts in Houston, Texas.", faqs: HOME_FAQS,
        extra: [itemListNode(cats.map((c) => ({ name: c.name, path: `/products/${c.slug}` })))],
      })} />

      <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-leaf-50 via-white to-leaf-100/70 text-ink-900">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(234,88,12,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(234,88,12,0.05)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(85%_80%_at_65%_20%,#000_15%,transparent_78%)]"
        />
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full border border-leaf-500/15" />
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-[25rem] rounded-full border border-leaf-500/20" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 left-1/4 size-[26rem] rounded-full bg-leaf-500/15 blur-3xl" />
        <div className="wrap relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-14 lg:py-20">
          <div className="relative z-10 animate-fade-up">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-leaf-200 bg-white/90 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-leaf-800 shadow-sm backdrop-blur-sm">
              <span className="size-2 rounded-full bg-leaf-600 shadow-[0_0_8px_#EA580C]" /> Turbine &amp; aviation parts sourcing
            </p>
            <h1 className="max-w-[13ch] text-ink-950">Aircraft and turbine parts. Sourced around your part number.</h1>
            <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-ink-700 sm:text-lg">
              Turbospare handles quotation requests for aircraft engine, airframe and gas turbine parts. Tell us what you need and where it is going, and we reply in writing with what can be sourced, in what condition and with which documents.
            </p>
            <form action="/products" role="search" className="mt-7 flex max-w-xl flex-col gap-2 rounded-2xl border border-leaf-200 bg-white p-2 shadow-[0_18px_42px_rgba(234,88,12,0.12)] sm:flex-row">
              <label htmlFor="hero-q" className="sr-only">Search by part number</label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
                <input id="hero-q" name="q" type="search" placeholder="Enter a part number or NSN" className="field border-transparent! bg-transparent! pl-11 shadow-none!" autoComplete="off" />
              </div>
              <button className="btn btn-primary min-h-12 sm:px-6" type="submit">Search catalogue <ArrowUpRight className="size-4" aria-hidden /></button>
            </form>
            <div className="mt-4 flex flex-wrap gap-3">
              <QuoteButton />
              <Link href="/categories" className="btn btn-outline">Browse categories</Link>
            </div>
            <dl className="mt-9 grid max-w-xl grid-cols-3 gap-4 border-t border-leaf-200/80 pt-5 text-sm">
              {[[String(cats.length), "product categories"], [String(getPlatforms().length), "engine platforms"], ["Houston, TX", "sales office"]].map(([n, l]) => (
                <div key={l} className="rounded-xl border border-leaf-200/80 bg-white/90 p-3 shadow-sm">
                  <dt className="sr-only">{l}</dt>
                  <dd>
                    <span className="block font-display text-2xl font-extrabold text-leaf-700">{n}</span>
                    <span className="text-muted">{l}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="min-w-0 animate-fade-up [animation-delay:120ms]">
            <div className="hero-photo border-leaf-200! shadow-[0_24px_60px_rgba(234,88,12,0.16)]!">
              {/* Real-world gas-turbine compressor rotor photograph; see public/IMAGE-CREDITS.md. */}
              <Image
                src="https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/Axial_compressor_rotor_of_a_gas_turbine%2C_Deutsches_Museum.jpg/1280px-Axial_compressor_rotor_of_a_gas_turbine%2C_Deutsches_Museum.jpg"
                alt="Large axial compressor rotor from an industrial gas turbine displayed on its support stand"
                width={1280}
                height={853}
                preload
                sizes="(min-width: 1024px) 46vw, 100vw"
              />
              <div className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 rounded-full border border-leaf-200 bg-white/90 px-4 py-2 text-xs font-bold tracking-wide text-ink-900 shadow-sm backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-leaf-600" />
                Precision turbine engineering
              </div>
              <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8">
                <span aria-hidden className="mb-3 block h-0.5 w-12 rounded-full bg-gradient-to-r from-leaf-500 to-signal" />
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-leaf-200">Industrial &amp; aviation supply</p>
                <p className="mt-2 max-w-md text-2xl font-extrabold leading-tight text-white sm:text-3xl">Critical components. Clear sourcing. Documented quotations.</p>
              </div>
            </div>
            <p className="mt-3 text-right text-[0.68rem] text-muted">Photo: Wilfredor / Wikimedia Commons · CC0 1.0 · <a className="underline underline-offset-2 hover:text-leaf-700" href="https://commons.wikimedia.org/wiki/File:Axial_compressor_rotor_of_a_gas_turbine,_Deutsches_Museum.jpg" target="_blank" rel="noreferrer">View source</a></p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="how-h">
        <div className="wrap">
          <SectionHead eyebrow="Process" title="How a Turbospare quote works" intro="There is no cart and no listed price. Aircraft and turbine parts vary by condition, documentation and availability, so each one is quoted individually." />
          <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="surface-card group relative overflow-hidden p-5 sm:p-6">
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-leaf-600 to-signal opacity-80 transition-opacity group-hover:opacity-100" />
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-leaf-600 to-leaf-800 font-extrabold text-white shadow-[0_10px_20px_-10px_rgba(234,88,12,0.75)]">0{i + 1}</span>
                  <span className="pn text-xs font-semibold text-muted">STEP {i + 1}/4</span>
                </div>
                <h3 className="mt-4 group-hover:text-leaf-800">{t}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section border-y border-line bg-white" aria-labelledby="cats-h">
        <div className="wrap">
          <SectionHead eyebrow="Catalogue" title="Spare parts by category" intro={`${cats.length} categories organise ${total.toLocaleString("en-US")} catalogue listings. A listing identifies a part number; it does not indicate stock.`} href="/products" hrefLabel="All products" />
          <ul className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {cats.map((c, idx) => {
              const style = getCategoryCardStyle(idx);
              return (
                <li key={c.slug}>
                  <Link href={`/products/${c.slug}`} className="surface-card group flex h-full flex-col overflow-hidden">
                    <span className={`relative grid aspect-[16/9] w-full place-items-center overflow-hidden border-b border-line bg-gradient-to-br ${style.bg}`}>
                      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.035)_1px,transparent_1px)] bg-[size:32px_32px]" />
                      <span className={`relative grid size-16 place-items-center rounded-2xl border shadow-sm transition-transform duration-300 group-hover:scale-105 ${style.tile}`}>
                        <Icon name={c.icon} className="size-8" />
                      </span>
                      <span className={`absolute right-3 top-3 rounded-full border bg-white/95 px-2.5 py-1 text-[0.68rem] font-bold shadow-xs backdrop-blur-sm ${style.badge}`}>{c.partCount} listings</span>
                    </span>
                    <span className="flex flex-1 flex-col p-5 sm:p-6">
                      <span className="flex items-center gap-2 text-leaf-700">
                        <Icon name={c.icon} className="size-5" />
                        <span className="block font-display text-lg font-extrabold text-ink-900 group-hover:text-leaf-800">{c.name}</span>
                      </span>
                      <span className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">{c.description}</span>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-leaf-800">Explore category <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden /></span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="platforms-h">
        <div className="wrap">
          <SectionHead eyebrow="Categories" title="Parts requests by engine platform" intro="Operators usually think in engine families. Each category page explains how to frame a request for that family." href="/categories" hrefLabel="All categories" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {platforms.map((p) => (
              <Link key={p.slug} href={`/categories/${p.slug}`} className="surface-card group flex h-full flex-col overflow-hidden">
                <span className="relative grid aspect-[16/9] w-full place-items-center overflow-hidden border-b border-line bg-gradient-to-br from-leaf-50 via-white to-leaf-100/80">
                  <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(234,88,12,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(234,88,12,0.05)_1px,transparent_1px)] bg-[size:28px_28px]" />
                  <span className="relative grid size-14 place-items-center rounded-2xl border border-leaf-200 bg-white text-leaf-700 shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:border-leaf-500 group-hover:text-leaf-800">
                    <Package className="size-7" strokeWidth={1.6} aria-hidden />
                  </span>
                  <span className="absolute left-3 top-3 rounded-full border border-leaf-200 bg-white/95 px-2.5 py-1 text-[0.64rem] font-bold uppercase tracking-wide text-leaf-800 shadow-xs backdrop-blur-sm">{p.group}</span>
                </span>
                <span className="flex flex-1 flex-col p-5">
                  <span className="font-display text-lg font-extrabold text-ink-900 group-hover:text-leaf-800">{p.name}</span>
                  <span className="mt-1 flex-1 text-sm text-muted">{p.maker}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-leaf-800">View category <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden /></span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-y border-line bg-ink-50" aria-labelledby="need-h">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow mb-3">Before you send</p>
            <h2 id="need-h">What do we need to quote an aircraft part accurately?</h2>
            <p className="mt-4 max-w-[60ch] leading-relaxed">
              An accurate quote starts with an exact identification. The manufacturer part number, complete with any dash number, is the most important item. Alongside it, we need the equipment the part is for, because the same number can appear in several manuals with different configurations, and the condition and paperwork you require, because they decide which sources are suitable.
            </p>
            <p className="mt-4 max-w-[60ch] leading-relaxed">
              If you only have an NSN or a drawing number, send that. If identifiers disagree, we say so rather than guess. Our <Link href="/blog/how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts" className="link">RFQ checklist</Link> explains each field.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <QuoteButton />
              <Link href="/contact" className="btn btn-outline">Ask a question</Link>
            </div>
          </div>
          <dl className="titleblock grid grid-cols-1 text-[0.95rem] sm:grid-cols-2">
            {[["Part number", "With dash number or suffix"], ["Equipment", "Engine or aircraft model and series"], ["Position", "Stage, IPC figure and item"], ["Quantity", "And whether a matched set is needed"], ["Condition", "New, overhauled, serviceable or other"], ["Documents", "Certificate of conformance or release certificate"], ["Delivery", "Location and need-by date"], ["Identifiers", "NSN, CAGE code, drawing number"]].map(([t, d], i) => (
              <div key={t} className={`border-ink-900/10 p-4 transition-colors hover:bg-leaf-50/40 ${i % 2 === 0 ? "sm:border-r" : ""} ${i < 6 ? "border-b" : ""}`}>
                <dt className="flex items-center gap-2 font-semibold uppercase tracking-wider">
                  <span aria-hidden className="size-1.5 rounded-full bg-leaf-600" />
                  {t}
                </dt>
                <dd className="mt-1 font-medium text-ink-900">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section" aria-labelledby="why-h">
        <div className="wrap">
          <SectionHead eyebrow="Working together" title="How we work with international buyers" />
          <div className="grid gap-5 md:grid-cols-2">
            {PILLARS.map((item) => {
              const PillarIcon = item.icon;
              return (
                <div key={item.title} className="surface-card flex gap-4 p-6">
                  <span className="icon-tile">
                    <PillarIcon className="size-6" strokeWidth={1.6} aria-hidden />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p className="mt-2 max-w-[60ch] leading-relaxed text-muted">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-8"><Link href="/quality-compliance" className="link inline-flex items-center gap-1 font-medium">Read about quality and compliance<ArrowRight className="size-4" aria-hidden /></Link></p>
        </div>
      </section>

      <section className="section border-y border-line bg-white" aria-labelledby="ind-h">
        <div className="wrap">
          <SectionHead eyebrow="Sectors" title="Industries we support" href="/industries" hrefLabel="All industries" intro="Aviation and industrial buyers need different things from a supplier. Each industry page sets out what to include in a request." />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {industries.map((i) => (
              <li key={i.slug}>
                <Link href={`/industries/${i.slug}`} className="surface-card group flex h-full flex-col gap-3 p-5">
                  <span className="flex items-center justify-between">
                    <span className="icon-tile transition-colors group-hover:bg-leaf-100"><Icon name={i.icon} className="size-6" /></span>
                    <ArrowUpRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-leaf-700" aria-hidden />
                  </span>
                  <span className="font-display text-lg font-bold text-ink-900 group-hover:text-leaf-800">{i.name}</span>
                  <span className="text-sm leading-relaxed text-muted">{i.keyParts.slice(0, 3).join(", ")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="rare-h">
        <div className="wrap">
          <div className="relative overflow-hidden rounded-panel border border-leaf-200 bg-gradient-to-br from-leaf-50 via-white to-ink-50 p-6 shadow-sm sm:p-10">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full border border-leaf-500/25" />
            <div aria-hidden className="pointer-events-none absolute -bottom-20 right-24 size-44 rounded-full bg-signal/15 blur-2xl" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow mb-2 flex items-center gap-2"><Gem className="size-4" aria-hidden /> Rare &amp; hard to find</p>
                <h2 id="rare-h">Looking for a part that is no longer in production?</h2>
                <p className="mt-3 leading-relaxed text-muted">Our Hot Stock list covers excess, odd-lot and short-supply inventory. If a part is not there, send the number anyway — sourcing often starts with a request, not a listing.</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link href="/products/hot-stock" className="btn btn-primary">Browse Rare Parts <ArrowUpRight className="size-4" aria-hidden /></Link>
                <QuoteButton variant="outline" label="Ask us to source it" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section pt-0!" aria-labelledby="res-h">
        <div className="wrap">
          <SectionHead eyebrow="Resources" title="Buyer resources" href="/blog" hrefLabel="All articles" />
          <ul className="grid gap-5 md:grid-cols-3">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="surface-card group flex h-full flex-col p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-leaf-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-leaf-800">{p.category}</span>
                    <span className="text-xs font-medium text-muted">{p.readingMinutes} min read</span>
                  </div>
                  <h3 className="mt-3 group-hover:text-leaf-800"><span className="bg-gradient-to-r from-leaf-500 to-signal bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_2px]">{p.title}</span></h3>
                  <span className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{p.excerpt}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-leaf-800">
                    Read article
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqSection faqs={HOME_FAQS} />
      <CtaBand />
      <ContactWidget />
    </>
  );
}

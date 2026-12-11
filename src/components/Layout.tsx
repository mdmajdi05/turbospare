import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "./Breadcrumbs";
import { QuoteButton } from "./QuoteButton";
import type { Crumb } from "@/lib/schema";
import type { QuoteContext } from "@/lib/mail";

/** Interior page header: quiet paper tone, left aligned, with breadcrumbs. */
export function PageHero({
  title,
  intro,
  crumbs,
  children,
  aside,
  eyebrow,
}: {
  title: string;
  /** Small uppercase label above the heading (e.g. the category group). */
  eyebrow?: string;
  intro?: string;
  crumbs?: Crumb[];
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-ink-50 via-white to-leaf-50/60">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(17,19,23,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,19,23,0.045)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(70%_90%_at_15%_0%,#000_10%,transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full bg-leaf-200/30 blur-3xl"
      />
      <div className="wrap relative grid gap-8 py-11 sm:py-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-14 lg:py-16">
        <div className="max-w-3xl animate-fade-up">
          {crumbs && (
            <div className="mb-5">
              <Breadcrumbs crumbs={crumbs} />
            </div>
          )}
          <span aria-hidden className="mb-5 block h-1 w-14 rounded-full bg-gradient-to-r from-leaf-500 to-leaf-700" />
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="text-ink-950">{title}</h1>
          {intro && (
            <p className="mt-5 max-w-[62ch] text-[1.02rem] leading-relaxed text-text/85 sm:text-lg">{intro}</p>
          )}
          {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}

export function SectionHead({
  title,
  intro,
  eyebrow,
  href,
  hrefLabel,
}: {
  title: string;
  intro?: string;
  eyebrow?: string;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2>{title}</h2>
        {intro && <p className="mt-3 text-[1.02rem] leading-relaxed text-muted">{intro}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-line bg-white px-3.5 py-2 text-sm font-bold text-ink-800 shadow-sm transition-colors hover:border-leaf-500 hover:bg-leaf-50 hover:text-leaf-800 sm:self-auto"
        >
          {hrefLabel ?? "View all"}
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}

export function CtaBand({
  title = "Send us the part number. We will check sourcing.",
  text = "Include the equipment model, quantity, condition and documents you need. We reply with availability, lead time and terms confirmed for that part.",
  context,
  formHref = "/request-a-quote",
}: {
  title?: string;
  text?: string;
  context?: QuoteContext;
  formHref?: string;
}) {
  return (
    <section className="section pt-0!">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-[2rem] border border-leaf-200 bg-gradient-to-br from-leaf-50 via-white to-leaf-100 px-6 py-11 text-ink-900 shadow-[0_24px_60px_-28px_rgba(234,88,12,0.22)] sm:px-10 sm:py-14">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(234,88,12,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(234,88,12,0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(80%_80%_at_70%_20%,#000_10%,transparent_75%)]"
          />
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full border border-leaf-500/20" />
          <div aria-hidden className="pointer-events-none absolute -bottom-28 -right-10 size-64 rounded-full bg-leaf-500/15 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-leaf-700">Start a sourcing request</p>
              <h2 className="mt-2 text-ink-900">{title}</h2>
              <p className="mt-3 max-w-xl leading-relaxed text-muted">{text}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <QuoteButton context={context} />
              <Link href={formHref} className="btn btn-outline">
                Open the quote form
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

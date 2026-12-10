import Link from "next/link";
import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { QuoteButton } from "./QuoteButton";
import { ADDRESS_LINE, MAPS_URL, SITE } from "@/lib/site";

type Cat = { slug: string; name: string };

const EXPLORE: [string, string][] = [
  ["/products", "All products"],
  ["/engine-platforms", "Engine platforms"],
  ["/brands", "Brands & manufacturers"],
  ["/industries", "Industries we serve"],
  ["/federal-supply-groups", "Federal supply groups"],
];

const COMPANY: [string, string][] = [
  ["/about", "About Turbospare"],
  ["/quality-compliance", "Quality & compliance"],
  ["/blog", "Resources"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
  ["/request-a-quote", "Request a quote"],
  ["/sitemap", "Sitemap"],
];

export function Footer({ categories }: { categories: Cat[] }) {
  const link = "inline-flex text-[0.9rem] text-ink-700 transition-colors hover:text-leaf-700";
  return (
    <footer className="relative border-t border-line bg-gradient-to-b from-leaf-50/70 to-white text-ink-700">
      <div aria-hidden className="h-1 w-full bg-gradient-to-r from-leaf-700 via-leaf-500 to-signal" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(234,88,12,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(234,88,12,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(80%_60%_at_20%_0%,#000_10%,transparent_70%)]"
      />
      <div className="wrap relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.35fr_1.3fr_1fr_1fr] lg:gap-12">
        <div className="max-w-sm">
          <Link href="/" aria-label="Turbospare home" className="inline-flex">
            <Logo />
          </Link>
          <p className="mt-5 text-[0.93rem] leading-relaxed text-muted">
            Aircraft, aircraft engine and gas turbine spare parts, quoted to your part number from Houston, Texas.
          </p>
          <address className="mt-6 space-y-3 text-[0.9rem] not-italic">
            <p className="flex gap-2.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-leaf-100 text-leaf-700">
                <MapPin className="size-3.5" aria-hidden />
              </span>
              <a href={MAPS_URL} className={link} target="_blank" rel="noopener noreferrer">
                {ADDRESS_LINE}
              </a>
            </p>
            <p className="flex gap-2.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-leaf-100 text-leaf-700">
                <Phone className="size-3.5" aria-hidden />
              </span>
              <a href={`tel:${SITE.phoneHref}`} className={link}>
                {SITE.phone}
              </a>
            </p>
            <p className="flex gap-2.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-leaf-100 text-leaf-700">
                <Mail className="size-3.5" aria-hidden />
              </span>
              <a href={`mailto:${SITE.email}`} className={`${link} break-all`}>
                {SITE.email}
              </a>
            </p>
          </address>
          <QuoteButton className="mt-6" />
        </div>

        <nav aria-label="Product categories">
          <h2 className="mb-4 text-sm! font-extrabold! uppercase! tracking-[0.14em]! text-ink-900!">Product categories</h2>
          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/products/${c.slug}`} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Explore">
          <h2 className="mb-4 text-sm! font-extrabold! uppercase! tracking-[0.14em]! text-ink-900!">Explore</h2>
          <ul className="space-y-2">
            {EXPLORE.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company">
          <h2 className="mb-4 text-sm! font-extrabold! uppercase! tracking-[0.14em]! text-ink-900!">Company</h2>
          <ul className="space-y-2">
            {COMPANY.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="relative border-t border-line">
        <div className="wrap flex flex-col gap-4 py-6 text-[0.78rem] leading-relaxed text-muted lg:flex-row lg:items-start lg:justify-between">
          <p className="max-w-4xl">
            Turbospare is an independent supplier and is not affiliated with, or an authorised distributor of, any
            manufacturer named on this website unless a quotation states otherwise. Manufacturer names, trademarks and
            part numbers are the property of their owners and are used for identification only. Catalogue listings do not
            indicate stock; availability, condition and documentation are confirmed by written quotation.
          </p>
          <div className="flex shrink-0 items-center justify-between gap-6 lg:flex-col lg:items-end">
            <p>© {new Date().getFullYear()} Turbospare. All rights reserved.</p>
            <a
              href="#main"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 font-semibold text-ink-800 transition-colors hover:border-leaf-500 hover:text-leaf-700"
            >
              Back to top
              <ArrowUp className="size-3.5" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

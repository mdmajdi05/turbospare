import Link from "next/link";
import { QuoteButton } from "@/components/QuoteButton";
import { getCategories } from "@/lib/catalog";

export const metadata = { title: "Page not found | Turbospare", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap max-w-3xl">
        <p className="pn text-muted">Error 404</p>
        <h1 className="mt-2">This page could not be found</h1>
        <p className="mt-4 text-lg">The address may have changed or the part listing may have been removed. Try the catalogue, or send us the part number and we will check it.</p>
        <div className="mt-6 flex flex-wrap gap-3"><Link href="/products" className="btn btn-dark">Browse products</Link><QuoteButton /></div>
        <h2 className="mt-12 text-xl">Product categories</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">{getCategories().map((c) => <li key={c.slug}><Link href={`/products/${c.slug}`} className="link">{c.name}</Link></li>)}</ul>
      </div>
    </section>
  );
}

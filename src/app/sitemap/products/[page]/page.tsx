import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHero } from "@/components/Layout";
import { getProductsPage } from "@/lib/data";
import { getProductCount } from "@/lib/catalog";
import { HTML_SITEMAP_PAGE_SIZE } from "@/lib/sitemap";
import { productPath, productTitle } from "@/lib/product-view";
import { meta } from "@/lib/page";

type P = { params: Promise<{ page: string }> };
export const revalidate = 3600;
export const dynamicParams = true;
export const generateStaticParams = () => [{ page: "1" }];

export async function generateMetadata({ params }: P) {
  const n = Number((await params).page);
  // Link-directory pages are crawl aids: followed but not indexed, and excluded from the XML sitemap.
  return meta(`/sitemap/products/${n}`, `Product Directory Page ${n} | Turbospare Sitemap`, "Directory of Turbospare catalogue part numbers with links to each product page. Request a quote for any listed aircraft or turbine spare part.", { noindex: true, tails: [" – All Part Numbers"] });
}

export default async function DirectoryPage({ params }: P) {
  const n = Number((await params).page);
  const pages = Math.ceil(getProductCount() / HTML_SITEMAP_PAGE_SIZE);
  if (!Number.isInteger(n) || n < 1 || n > pages) notFound();
  const items = getProductsPage((n - 1) * HTML_SITEMAP_PAGE_SIZE, HTML_SITEMAP_PAGE_SIZE);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Sitemap", path: "/sitemap" }, { name: `Product directory ${n}`, path: `/sitemap/products/${n}` }];
  return (
    <>
      <PageHero title={`Product directory, page ${n} of ${pages}`} crumbs={crumbs} />
      <section className="section">
        <div className="wrap">
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => <li key={p.id} className="truncate"><Link href={productPath(p)} className="link text-sm">{productTitle(p)}</Link></li>)}
          </ul>
          <nav aria-label="Directory pages" className="mt-8 flex flex-wrap gap-2">
            {Array.from({ length: pages }, (_, i) => <Link key={i} href={`/sitemap/products/${i + 1}`} aria-current={i + 1 === n ? "page" : undefined} className={`btn min-h-10! px-3! py-1.5! text-sm ${i + 1 === n ? "btn-dark" : "btn-outline"}`}>{i + 1}</Link>)}
          </nav>
        </div>
      </section>
    </>
  );
}

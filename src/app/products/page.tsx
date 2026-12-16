import Link from "next/link";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd, itemListNode, pageGraph } from "@/lib/schema";
import { PRODUCTS_FAQS } from "@/lib/faqs";
import { countProducts, getCategories, getProductCount } from "@/lib/catalog";
import { meta } from "@/lib/page";

export const metadata = meta(
    "/products",
    "Aircraft & Turbine Spare Parts Catalogue",
    "Browse aircraft and gas turbine spare parts by category. Search part numbers, review available references and request a written quote from Turbospare.",
    { tails: [" | Turbospare"] },
);

const crumbs = [{ name: "Home", path: "/" }, { name: "Products", path: "/products" }];

export default function ProductsPage() {
    const categories = getCategories();
    const items = categories.map((category) => ({
        name: category.name,
        path: `/products/${category.slug}`,
    }));

    return (
        <>
            <JsonLd
                data={pageGraph({
                    path: "/products",
                    name: "Aircraft and turbine spare parts catalogue",
                    description: "Browse Turbospare catalogue parts by category.",
                    pageType: "CollectionPage",
                    crumbs,
                    extra: [itemListNode(items)],
                })}
            />
            <PageHero
                title="Aircraft and turbine spare parts"
                intro={`Browse ${getProductCount().toLocaleString("en-US")} catalogue references by category. Send a part number and equipment model to request availability, condition and documentation in a written quote.`}
                crumbs={crumbs}
            />
            <section className="section">
                <div className="wrap">
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {categories.map((category) => (
                            <li key={category.slug}>
                                <Link href={`/products/${category.slug}`} className="surface-card group flex h-full flex-col p-5 transition-colors hover:border-leaf-500 sm:p-6">
                                    <h2 className="font-display text-xl font-bold text-ink-950 group-hover:text-leaf-800">{category.name}</h2>
                                    <p className="mt-2 text-sm leading-6 text-muted">{category.description}</p>
                                    <span className="mt-4 text-sm font-semibold text-leaf-800">
                                        {countProducts(category.slug).toLocaleString("en-US")} part numbers
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
            <FaqSection faqs={PRODUCTS_FAQS} />
            <CtaBand />
        </>
    );
}
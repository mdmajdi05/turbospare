import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BlogCommentForm } from "@/components/BlogCommentForm";
import { CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd, blogNode, pageGraph } from "@/lib/schema";
import { getCategory, getPost, getPosts } from "@/lib/data";


import { meta } from "@/lib/page";
import type { Faq } from "@/lib/types";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map((p) => ({ slug: p.slug }));
const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

const POST_FAQS: Record<string, Faq[]> = {
  "how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts": [
    { q: "What is an RFQ for aircraft parts?", a: "A request for quotation asks a supplier to state price, condition, documents and lead time for specified parts. A complete RFQ names the part number, equipment, quantity, condition and delivery location." },
    { q: "Can I send an RFQ without a part number?", a: "You can, but identification from photographs or dimensions is provisional. A supplier should confirm the part number against the manufacturer's catalogue before quoting." },
    { q: "How many items should one RFQ contain?", a: "Use one list for routine bulk requirements. For an aircraft-on-ground need, send a single request for the critical item." },
    { q: "Should I state the documents I need in the RFQ?", a: "Yes. Documentation requirements can change which parts a supplier can offer, so state them before the quotation is issued." },
    { q: "What should a quotation include?", a: "The part number quoted, condition, documents, quantity available, lead time and commercial terms." },
  ],
  "nsn-cage-code-and-part-number-explained": [
    { q: "What does an NSN tell you?", a: "It classifies an item by function and characteristics. The first four digits are the federal supply class, and the last nine identify the item within NATO cataloguing." },
    { q: "What is a CAGE code?", a: "A five-character code identifying a supplier or manufacturer in government procurement systems. Non-US entities receive an NCAGE code." },
    { q: "Is a part number unique by itself?", a: "Only within the issuing organisation. Pairing it with a CAGE code identifies a specific item from a specific source." },
    { q: "Can one NSN cover several part numbers?", a: "Yes. Several manufacturers may supply parts under the same NSN, each with its own part number and CAGE code." },
    { q: "Which identifier should I trust if they disagree?", a: "None by guess. Ask the supplier to explain what each resolves to and verify against manufacturer data." },
  ],
  "new-overhauled-serviceable-aircraft-part-condition-and-release-documents": [
    { q: "What does overhauled mean for an aircraft part?", a: "Typically that the part was disassembled, inspected, repaired or replaced as needed, reassembled and tested to manufacturer data, then released by an authorised organisation." },
    { q: "What is FAA Form 8130-3?", a: "An authorised release certificate, also called an airworthiness approval tag, issued for aircraft parts in the United States." },
    { q: "Is a certificate of conformance the same as a release certificate?", a: "No. A certificate of conformance states conformity to a standard or order; it does not replace an airworthiness release where one is required." },
    { q: "What is back-to-birth traceability?", a: "Documented history from manufacture through every owner and repair, important for life-limited parts." },
    { q: "What does as removed mean?", a: "The part was taken off an aircraft or engine in whatever condition it was in, usually untested." },
  ],
};

export async function generateMetadata({ params }: P) {
  const b = getPost((await params).slug);
  if (!b) return {};
  return meta(`/blog/${b.slug}`, b.title, b.description, {
    tails: [" | Turbospare"],
    type: "article",
    publishedTime: b.publishedAt,
    modifiedTime: b.updatedAt,
  });
}

export default async function BlogPostPage({ params }: P) {
  const b = getPost((await params).slug);
  if (!b) notFound();
  const path = `/blog/${b.slug}`;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Resources", path: "/blog" }, { name: b.title, path }];
  const faqs = POST_FAQS[b.slug];
  const cats = b.relatedCategorySlugs.map(getCategory).filter(Boolean);
  const relatedArticles = getPosts().filter((post) => post.slug !== b.slug);

  return (
    <>
      <JsonLd data={pageGraph({ path, name: b.title, description: b.description, crumbs, faqs, extra: [blogNode(b, path)] })} />
      <article>
        <header className="border-b border-line bg-ink-50">
          <div className="wrap py-8 sm:py-12">
            <Breadcrumbs crumbs={crumbs} />
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.12em] text-leaf-800">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-leaf-200 bg-leaf-50 px-3 py-1">
                <BookOpen className="size-3.5" aria-hidden />
                {b.category}
              </span>
              <span className="inline-flex items-center gap-1 text-muted">
                <Clock className="size-3.5" aria-hidden />
                {b.readingMinutes} min read
              </span>
              <span className="inline-flex items-center gap-1 text-muted">
                <Calendar className="size-3.5" aria-hidden />
                <time dateTime={b.publishedAt}>{fmt(b.publishedAt)}</time>
              </span>
            </div>
            <h1 className="mt-4 max-w-4xl">{b.title}</h1>
            <p className="mt-4 max-w-[62ch] text-lg text-text/85">{b.excerpt}</p>
            <p className="mt-4 text-sm text-muted">
              By the Turbospare team
              {b.updatedAt !== b.publishedAt && (
                <>
                  {" "}
                  · Updated <time dateTime={b.updatedAt}>{fmt(b.updatedAt)}</time>
                </>
              )}
            </p>
          </div>
        </header>

        <div className="wrap grid gap-10 py-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-14 lg:py-14">
          <div className="space-y-8">
            <div className="surface-card p-6 sm:p-8">
              <div className="article text-[1.04rem] leading-[1.75]">
                {b.sections.map((s, idx) => (
                  <section key={s.h2}>
                    <h2 className={idx === 0 ? "mb-3" : "mt-10! mb-3"}>{s.h2}</h2>
                    {s.paragraphs.map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                    {s.list && (
                      <ul>
                        {s.list.map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            </div>

            {cats.length > 0 && (
              <div className="titleblock p-5">
                <h2 className="text-lg">Related part categories</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {cats.map((c) => (
                    <li key={c!.slug}>
                      <Link
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ink-50/70 px-3.5 py-1.5 text-sm font-semibold text-ink-900 transition-colors hover:border-leaf-500 hover:bg-leaf-50 hover:text-leaf-800"
                        href={`/products/${c!.slug}`}
                      >
                        {c!.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="h-fit space-y-6 text-[0.95rem] lg:sticky lg:top-28">
            <BlogCommentForm postTitle={b.title} />

            <div className="titleblock p-5 sm:p-6">
              <h2 className="text-lg">Related articles</h2>
              <ul className="mt-4 space-y-3">
                {relatedArticles.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group block rounded-xl border border-line bg-ink-50/60 p-4 transition-colors hover:border-leaf-500 hover:bg-leaf-50/50"
                    >
                      <span className="text-xs font-bold uppercase tracking-[0.1em] text-leaf-700">
                        {post.category} · {post.readingMinutes} min read
                      </span>
                      <span className="mt-1 block font-display font-bold text-ink-900 group-hover:text-leaf-800">
                        {post.title}
                      </span>
                      <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-leaf-800">
                        Read article
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs leading-relaxed text-muted">
              General guidance only. Follow your maintenance organisation’s procedures and your regulator’s requirements.
            </p>
          </aside>
        </div>
      </article>
      {faqs && <FaqSection faqs={faqs} />}
      <CtaBand />
    </>
  );
}
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { PageHero, CtaBand } from "@/components/Layout";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd, pageGraph, itemListNode } from "@/lib/schema";
import { getPosts } from "@/lib/catalog";
import { BLOG_FAQS } from "@/lib/faqs";
import { meta } from "@/lib/page";

export const metadata = meta(
  "/blog",
  "Aviation Parts Procurement Resources | Turbospare Blog",
  "Guides for buyers of aircraft and turbine spare parts: writing an RFQ, reading NSN and CAGE codes, and understanding condition terms and release documents.",
  { tails: [] },
);
const crumbs = [{ name: "Home", path: "/" }, { name: "Resources", path: "/blog" }];
const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export default function BlogPage() {
  const posts = getPosts();
  return (
    <>
      <JsonLd
        data={pageGraph({
          path: "/blog",
          name: "Resources",
          description: "Buyer guides for aircraft and turbine spare parts.",
          pageType: "CollectionPage",
          crumbs,
          faqs: BLOG_FAQS,
          extra: [itemListNode(posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}` })))],
        })}
      />
      <PageHero
        title="Buyer resources"
        crumbs={crumbs}
        intro="Practical guides on procurement, part identification and documentation for aircraft and turbine spare parts."
      />
      <section className="section">
        <div className="wrap">
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="surface-card group flex h-full flex-col overflow-hidden">
                  <div className="relative flex items-center justify-between gap-3 border-b border-line bg-gradient-to-r from-leaf-50 via-white to-leaf-100/70 px-5 py-4 text-ink-900">
                    <span className="inline-flex items-center gap-2 rounded-full border border-leaf-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-leaf-800">
                      <BookOpen className="size-3.5 text-leaf-700" aria-hidden />
                      {p.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                      <Clock className="size-3.5 text-leaf-700" aria-hidden />
                      {p.readingMinutes} min read
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <time dateTime={p.publishedAt} className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {fmt(p.publishedAt)}
                    </time>
                    <h2 className="mt-2 text-xl group-hover:text-leaf-800">{p.title}</h2>
                    <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-muted">{p.excerpt}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-leaf-800">
                      Read article
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <FaqSection faqs={BLOG_FAQS} />
      <CtaBand />
    </>
  );
}

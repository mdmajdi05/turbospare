"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Filter,
  Layers,
  LayoutGrid,
  List,
  Package,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { QuoteButton } from "./QuoteButton";
import type { ProductListItem } from "@/lib/product-view";
import type { FacetCount } from "@/lib/data";

type Result = { total: number; items: ProductListItem[] };
type TypeOpt = { slug: string; name: string };
type SortOpt = "relevance" | "pn-asc" | "pn-desc";

type Props = {
  category?: string;
  brand?: string;
  types?: TypeOpt[];
  facets?: { brands: FacetCount[]; types: FacetCount[] };
  overviewText?: string;
  exploreLabel?: string;
  initial: Result;
  pageSize?: number;
  readUrlQuery?: boolean;
  heading?: string;
};

async function fetchProducts(p: {
  category?: string;
  brand?: string;
  types: string[];
  brands: string[];
  q: string;
  sort: SortOpt;
  limit: number;
}): Promise<Result> {
  const sp = new URLSearchParams({ limit: String(p.limit), sort: p.sort });
  if (p.category) sp.set("category", p.category);
  const brandFilter = p.brands.length ? p.brands.join(",") : p.brand;
  if (brandFilter) sp.set("brand", brandFilter);
  if (p.types.length) sp.set("type", p.types.join(","));
  if (p.q) sp.set("q", p.q);
  const r = await fetch(`/api/products?${sp}`);
  if (!r.ok) throw new Error("Could not load parts");
  return r.json();
}

function RequestedPartCard({ term }: { term: string }) {
  return (
    <li className="surface-card flex flex-col overflow-hidden p-4">
      <div className="grid h-40 place-items-center rounded-xl border border-line bg-gradient-to-br from-leaf-50 via-white to-ink-50 text-leaf-700">
        <Package className="size-8" strokeWidth={1.7} aria-hidden />
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        <p className="pn line-clamp-2 break-all font-display text-base font-bold text-ink-900">{term}</p>
        <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-leaf-700">
          <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
          Available on request
        </p>
        <div className="mt-4">
          <QuoteButton
            className="min-h-10! w-full px-3! py-1.5! text-sm"
            label="Quote"
            context={{ partNumber: term, productName: `Part number ${term}` }}
          />
        </div>
      </div>
    </li>
  );
}

export function ProductExplorer({
  category,
  brand,
  types = [],
  facets,
  overviewText,
  exploreLabel = "Parts",
  initial,
  pageSize = 24,
  readUrlQuery = false,
  heading = "Available Parts",
}: Props) {
  const urlQ = useSearchParams().get("q") ?? "";
  const [input, setInput] = useState(readUrlQuery ? urlQ : "");
  const [q, setQ] = useState(readUrlQuery ? urlQ : "");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOpt>("relevance");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [limit, setLimit] = useState(pageSize);

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(input.trim());
      setLimit(pageSize);
    }, 250);
    return () => clearTimeout(t);
  }, [input, pageSize]);

  const pristine = !q && selectedTypes.length === 0 && selectedBrands.length === 0 && sort === "relevance" && limit === pageSize;
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ["products", category ?? "all", brand ?? "any", selectedTypes, selectedBrands, q, sort, limit],
    queryFn: () =>
      fetchProducts({
        category,
        brand,
        types: selectedTypes,
        brands: selectedBrands,
        q,
        sort,
        limit,
      }),
    placeholderData: keepPreviousData,
    ...(pristine ? { initialData: initial } : {}),
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  const typeOptions: FacetCount[] =
    facets?.types ??
    types.map((t) => ({ slug: t.slug, name: t.name, count: 0 }));
  const brandOptions: FacetCount[] = facets?.brands ?? [];

  const toggleType = (slug: string) => {
    setSelectedTypes((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
    setLimit(pageSize);
  };

  const toggleBrand = (slug: string) => {
    setSelectedBrands((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
    setLimit(pageSize);
  };

  const selectSingleType = (slug: string) => {
    setSelectedTypes(slug ? [slug] : []);
    setLimit(pageSize);
  };

  const clearFilters = () => {
    setInput("");
    setQ("");
    setSelectedTypes([]);
    setSelectedBrands([]);
    setSort("relevance");
    setLimit(pageSize);
  };

  const hasActiveFilters = Boolean(q || selectedTypes.length || selectedBrands.length || sort !== "relevance");

  return (
    <div className="space-y-8">
      {/* Top Overview + Explore Sub-types Row (matches 2nd reference screenshot) */}
      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
        <div className="titleblock p-5">
          <p className="flex items-center gap-2 font-display text-sm font-extrabold text-ink-900">
            <SlidersHorizontal className="size-4 text-leaf-700" aria-hidden />
            Category Overview
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {overviewText ??
              `${exploreLabel}: ${initial.total.toLocaleString("en-US")} part numbers available for written quotation. Availability, condition and documentation are confirmed per request.`}
          </p>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-leaf-200 bg-leaf-50 px-4 py-3">
            <Layers className="size-5 shrink-0 text-leaf-700" aria-hidden />
            <span className="font-display text-base font-extrabold text-ink-900">
              {initial.total.toLocaleString("en-US")} Parts
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl">
                Explore <span className="text-leaf-700">{exploreLabel}</span>
              </h2>
              <span aria-hidden className="mt-1.5 block h-0.5 w-14 rounded-full bg-leaf-600" />
            </div>

            <div className="inline-flex rounded-xl border border-line bg-white p-1 shadow-xs" role="group" aria-label="View mode">
              <button
                type="button"
                onClick={() => setView("grid")}
                aria-pressed={view === "grid"}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${view === "grid" ? "bg-leaf-700 text-white" : "text-ink-700 hover:bg-leaf-50"
                  }`}
              >
                <LayoutGrid className="size-4" aria-hidden />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setView("table")}
                aria-pressed={view === "table"}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${view === "table" ? "bg-leaf-700 text-white" : "text-ink-700 hover:bg-leaf-50"
                  }`}
              >
                <List className="size-4" aria-hidden />
                Table
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            <button
              type="button"
              onClick={() => selectSingleType("")}
              className={`surface-card flex flex-col justify-between p-4 text-left ${selectedTypes.length === 0 ? "border-leaf-600 bg-leaf-50/60" : ""
                }`}
            >
              <span className="line-clamp-2 text-xs font-bold text-ink-900">All {exploreLabel}</span>
              <span className="my-4 grid place-items-center text-leaf-700">
                <Package className="size-7" strokeWidth={1.6} aria-hidden />
              </span>
              <span className="text-xs font-medium text-muted">{initial.total.toLocaleString("en-US")} parts</span>
            </button>

            {typeOptions.slice(0, 5).map((t) => {
              const active = selectedTypes.length === 1 && selectedTypes[0] === t.slug;
              return (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => selectSingleType(t.slug)}
                  className={`surface-card flex flex-col justify-between p-4 text-left ${active ? "border-leaf-600 bg-leaf-50/60" : ""
                    }`}
                >
                  <span className="line-clamp-2 text-xs font-bold text-ink-900">{t.name}</span>
                  <span className="my-4 grid place-items-center text-leaf-700">
                    <Package className="size-7" strokeWidth={1.6} aria-hidden />
                  </span>
                  <span className="text-xs font-medium text-muted">
                    {t.count > 0 ? `${t.count.toLocaleString("en-US")} parts` : "View type"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Filter Sidebar + Product Grid/Table Row (matches 3rd reference screenshot) */}
      <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
        <aside className="titleblock p-5 lg:sticky lg:top-24" aria-label="Filter products">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 font-display text-sm font-extrabold text-ink-900">
              <Filter className="size-4 text-leaf-700" aria-hidden />
              Filter Products
            </p>
            {hasActiveFilters && (
              <button type="button" onClick={clearFilters} className="text-xs font-bold text-leaf-700 hover:underline">
                Reset
              </button>
            )}
          </div>

          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative mt-4">
            <label htmlFor="part-search" className="sr-only">
              Search by part number or description
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="part-search"
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Search within ${exploreLabel}...`}
              className="field pn pl-9 text-sm"
              autoComplete="off"
            />
          </form>

          {brandOptions.length > 0 && !brand && (
            <details open className="mt-5 border-t border-line pt-4">
              <summary className="flex items-center justify-between text-sm font-bold text-ink-900">
                Brands
                <ChevronDown className="chev size-4 text-muted transition-transform" aria-hidden />
              </summary>
              <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1 text-sm">
                {brandOptions.map((b, i) => (
                  <li key={i} className="flex items-center justify-between gap-2">
                    <label className="flex min-w-0 cursor-pointer items-center gap-2 text-ink-800">
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(b.slug)}
                        onChange={() => toggleBrand(b.slug)}
                        className="size-4 rounded border-line accent-leaf-700"
                      />
                      <span className="truncate">{b.name}</span>
                    </label>
                    <span className="text-xs text-muted">({b.count})</span>
                  </li>
                ))}
              </ul>
            </details>
          )}

          {typeOptions.length > 0 && (
            <details open className="mt-5 border-t border-line pt-4">
              <summary className="flex items-center justify-between text-sm font-bold text-ink-900">
                Part Types
                <ChevronDown className="chev size-4 text-muted transition-transform" aria-hidden />
              </summary>
              <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1 text-sm">
                {typeOptions.map((t) => (
                  <li key={t.slug} className="flex items-center justify-between gap-2">
                    <label className="flex min-w-0 cursor-pointer items-center gap-2 text-ink-800">
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(t.slug)}
                        onChange={() => toggleType(t.slug)}
                        className="size-4 rounded border-line accent-leaf-700"
                      />
                      <span className="truncate">{t.name}</span>
                    </label>
                    {t.count > 0 && <span className="text-xs text-muted">({t.count})</span>}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl">{heading}</h2>
              <span aria-hidden className="mt-1.5 block h-0.5 w-14 rounded-full bg-leaf-600" />
              <p className="mt-2 text-sm text-muted" role="status" aria-live="polite">
                {isFetching
                  ? "Loading part numbers…"
                  : items.length === 0 && q
                    ? `No catalogue match for “${q}”. Request a quote below.`
                    : `Showing 1–${items.length} of ${total.toLocaleString("en-US")} parts${q ? ` for “${q}”` : ""}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="part-sort" className="text-sm font-medium text-muted">
                Sort by:
              </label>
              <select
                id="part-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOpt)}
                className="field min-h-10! w-auto py-1.5! text-sm"
              >
                <option value="relevance">Relevance</option>
                <option value="pn-asc">Part Number (A–Z)</option>
                <option value="pn-desc">Part Number (Z–A)</option>
              </select>
            </div>
          </div>

          {isError ? (
            <div className="mt-5 rounded-xl border-l-4 border-[#DC2626] bg-white p-4">
              <p className="font-semibold">The part list could not be loaded.</p>
              <button type="button" onClick={() => refetch()} className="btn btn-outline mt-3">
                Try again
              </button>
            </div>
          ) : items.length === 0 && !isFetching ? (
            q ? (
              <div className="mt-5">
                <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  <RequestedPartCard term={q.slice(0, 80)} />
                </ul>
                {(selectedTypes.length > 0 || selectedBrands.length > 0) && (
                  <button type="button" onClick={clearFilters} className="btn btn-outline mt-4">
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-panel border border-dashed border-leaf-200 bg-white p-6">
                <p className="font-semibold">No listing matches your current filters.</p>
                <p className="mt-1 text-muted">The catalogue is a starting point. We can still check this part number for you.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={clearFilters} className="btn btn-outline">
                    Clear filters
                  </button>
                </div>
              </div>
            )
          ) : view === "grid" ? (
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((p) => (
                <li key={p.id} className="surface-card flex flex-col overflow-hidden p-4">
                  <Link
                    href={`/products/${p.categorySlug}/${p.slug}`}
                    className="grid h-40 place-items-center rounded-xl border border-line bg-gradient-to-br from-leaf-50 via-white to-ink-50 text-leaf-700 transition-colors hover:border-leaf-500"
                    aria-label={`${p.shortDescription} ${p.partNumber}`}
                  >
                    <Package className="size-8" strokeWidth={1.7} aria-hidden />
                  </Link>
                  <div className="mt-4 flex flex-1 flex-col">
                    <Link
                      href={`/products/${p.categorySlug}/${p.slug}`}
                      className="line-clamp-2 font-display text-base font-bold text-ink-900 hover:text-leaf-700"
                    >
                      {p.shortDescription}
                    </Link>
                    <p className="pn mt-1 text-xs font-medium text-muted">{p.partNumber}</p>
                    <div className="mt-2.5">
                      <span className="inline-block rounded-md border border-leaf-200 bg-leaf-50 px-2.5 py-0.5 text-xs font-semibold text-leaf-800">
                        {p.manufacturer}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-muted">{p.type}</p>
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-leaf-700">
                      <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
                      Available on request
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2 pt-1">
                      <Link
                        href={`/products/${p.categorySlug}/${p.slug}`}
                        className="btn btn-outline min-h-10! px-3! py-1.5! text-sm"
                      >
                        View <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                      <QuoteButton
                        className="min-h-10! w-full px-3! py-1.5! text-sm"
                        label="Quote"
                        context={{ partNumber: p.partNumber, productName: p.shortDescription }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 overflow-x-auto rounded-panel border border-line bg-white shadow-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-ink-50 text-xs font-bold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3">Part number</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Manufacturer</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map((p) => (
                    <tr key={p.id} className="transition-colors hover:bg-leaf-50/40">
                      <td className="px-4 py-3">
                        <Link
                          href={`/products/${p.categorySlug}/${p.slug}`}
                          className="pn font-semibold text-ink-900 hover:text-leaf-700 hover:underline"
                        >
                          {p.partNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-medium text-ink-800">{p.shortDescription}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block rounded-md border border-leaf-200 bg-leaf-50 px-2 py-0.5 text-xs font-semibold text-leaf-800">
                          {p.manufacturer}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">{p.type}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/products/${p.categorySlug}/${p.slug}`}
                            className="btn btn-outline min-h-9! px-3! py-1! text-xs"
                          >
                            View
                          </Link>
                          <QuoteButton
                            className="min-h-9! px-3! py-1! text-xs"
                            label="Quote"
                            context={{ partNumber: p.partNumber, productName: p.shortDescription }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {items.length < total && (
            <div className="mt-6 text-center">
              <button
                type="button"
                className="btn btn-outline"
                disabled={isFetching}
                onClick={() => setLimit((l) => l + pageSize)}
              >
                Show {Math.min(pageSize, total - items.length)} more
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

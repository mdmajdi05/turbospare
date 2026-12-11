"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Icon } from "./Icon";

export type BrowserItem = {
  slug: string;
  name: string;
  description: string;
  features: string[];
  partCount: number | null;
  icon: string;
};

export type BrowserGroup = {
  id: string;
  name: string;
  subtitle: string;
  asCards: boolean;
  items: BrowserItem[];
};

const count = (n: number | null) => (n && n > 0 ? `${n.toLocaleString("en-US")} part numbers` : "Part numbers on request");

/**
 * Filter tabs ("All" plus one per group) and the grouped listing for /categories.
 * Small groups render as cards; the two very large groups render as compact lists, like the reference page.
 */
export function CategoryBrowser({ groups }: { groups: BrowserGroup[] }) {
  const [active, setActive] = useState("all");
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  // In-page links such as /categories#aero-derivative-gas-turbines must work even when another tab is selected.
  useEffect(() => {
    const apply = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!groups.some((g) => g.id === id)) return;
      setActive("all");
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [groups]);

  const visible = active === "all" ? groups : groups.filter((g) => g.id === active);

  const tab = (selected: boolean) =>
    `inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
      selected
        ? "border-leaf-700 bg-leaf-700 text-white shadow-sm"
        : "border-line bg-white text-ink-800 hover:border-leaf-500 hover:bg-leaf-50 hover:text-leaf-800"
    }`;

  return (
    <div>
      <div role="group" aria-label="Filter categories by group" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={active === "all"} onClick={() => setActive("all")} className={tab(active === "all")}>
          All <span className="opacity-80">({total})</span>
        </button>
        {groups.map((g) => (
          <button key={g.id} type="button" aria-pressed={active === g.id} onClick={() => setActive(g.id)} className={tab(active === g.id)}>
            {g.name} <span className="opacity-80">({g.items.length})</span>
          </button>
        ))}
      </div>

      <div className="mt-10 space-y-14">
        {visible.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="scroll-mt-28">
            <div className="mb-6 flex flex-col gap-1 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id={`${g.id}-h`}>
                  {g.name} <span className="text-leaf-700">({g.items.length})</span>
                </h2>
                {g.subtitle && <p className="mt-2 text-[1.02rem] leading-relaxed text-muted">{g.subtitle}</p>}
              </div>
            </div>

            {g.asCards ? (
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/categories/${c.slug}`} className="surface-card group flex h-full flex-col p-5 sm:p-6">
                      <span className="flex items-start gap-3">
                        <span className="icon-tile">
                          <Icon name={c.icon} className="size-6" />
                        </span>
                        <span className="block font-display text-lg font-extrabold leading-snug text-ink-900 group-hover:text-leaf-800">{c.name}</span>
                      </span>
                      <span className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{c.description}</span>
                      {c.features.length > 0 && (
                        <ul className="mt-3 space-y-1.5">
                          {c.features.slice(0, 2).map((f) => (
                            <li key={f} className="flex items-start gap-2 text-sm font-medium text-ink-800">
                              <Check className="mt-0.5 size-4 shrink-0 text-leaf-700" aria-hidden />
                              {f}
                            </li>
                          ))}
                        </ul>
                      )}
                      <span className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 text-sm">
                        <span className="pt-0.5 font-semibold text-muted">{count(c.partCount)}</span>
                        <span className="inline-flex items-center gap-1 font-extrabold text-leaf-800">
                          View Parts
                          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((c) => (
                  <li key={c.slug} className="border-b border-line">
                    <Link
                      href={`/categories/${c.slug}`}
                      className="group flex items-center justify-between gap-3 py-2.5 text-sm font-semibold text-ink-800 transition-colors hover:text-leaf-800"
                    >
                      <span className="min-w-0 truncate">{c.name}</span>
                      <span className="shrink-0 rounded-full bg-leaf-50 px-2.5 py-0.5 text-xs font-bold text-leaf-800 group-hover:bg-leaf-100">
                        {c.partCount && c.partCount > 0 ? c.partCount.toLocaleString("en-US") : "On request"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

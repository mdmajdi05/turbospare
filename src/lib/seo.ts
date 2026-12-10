import type { Metadata } from "next";
import { SITE, abs } from "./site";

const TITLE_MIN = 50, TITLE_MAX = 60, DESC_MIN = 150, DESC_MAX = 160;

const trimWords = (s: string, max: number) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 0)).replace(/[\s,;:–|&-]+$/, "");
};

const subsets = <T,>(xs: T[]): T[][] => xs.reduce<T[][]>((acc, x) => acc.concat(acc.map((s) => [...s, x])), [[]]).sort((a, b) => a.length - b.length);
const MID_TAILS = [" – Request a Quote", " Supplier", " Quotes", " in Houston, TX"];
const BRAND = " | Turbospare";

/** Build a 50–60 character title. Tries the caller's tails, then extra qualifiers, preferring the shortest combination in range. */
export function fitTitle(main: string, tails: string[] = [BRAND]): string {
  const m = trimWords(main, TITLE_MAX);
  const inRange = (t: string) => t.length >= TITLE_MIN && t.length <= TITLE_MAX;
  if (inRange(m)) return m;
  const callerTails = tails.filter((t) => t !== BRAND);
  const mids = [...callerTails, ...MID_TAILS.filter((t) => !callerTails.includes(t))];
  for (const withBrand of [true, false]) {
    for (const sub of subsets(mids)) {
      const t = m + sub.join("") + (withBrand ? BRAND : "");
      if (inRange(t)) return t;
    }
  }
  return m;
}

const FILLERS = [
  "Request a quote from Turbospare.", "Availability and documents are confirmed per part.", "Contact our Houston sales team.",
  "Quotes state condition, documents and lead time.", "Worldwide enquiries welcome.", "Send a part number to start.",
  "Written quotations only.", "No online checkout.", "Houston, Texas.", "Ask us.", "Quotes only.", "Ask for a quote.",
];

/** Build a 150–160 character description from whole sentences; searches filler combinations for one that lands in range. */
export function fitDescription(base: string, extras: string[] = []): string {
  let d = base.trim();
  if (d.length > DESC_MAX) {
    const parts = d.split(/(?<=[.!?])\s+/);
    while (parts.length > 1 && parts.join(" ").length > DESC_MAX) parts.pop();
    d = parts.join(" ");
    if (d.length > DESC_MAX) return trimWords(d, DESC_MAX - 1).replace(/[.,;:]$/, "") + ".";
  }
  if (d.length >= DESC_MIN) return d;
  const bank = [...extras, ...FILLERS.filter((f) => !extras.includes(f))].slice(0, 14);
  let best = d;
  for (const sub of subsets(bank)) {
    const t = [d, ...sub].join(" ");
    if (t.length >= DESC_MIN && t.length <= DESC_MAX) return t;
    if (t.length <= DESC_MAX && t.length > best.length) best = t;
  }
  return best;
}

type PageMeta = { title: string; description: string; path: string; noindex?: boolean; type?: "website" | "article"; publishedTime?: string; modifiedTime?: string };

export function pageMetadata({ title, description, path, noindex, type = "website", publishedTime, modifiedTime }: PageMeta): Metadata {
  const url = abs(path);
  const og = abs(`/og?t=${encodeURIComponent(title.replace(/\s*\|\s*Turbospare$/, "").slice(0, 90))}`);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      title, description, url, siteName: SITE.name, locale: "en_US", type,
      ...(type === "article" ? { publishedTime, modifiedTime } : {}),
      images: [{ url: og, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { SITE } from "@/lib/site";
import { SeoCsvDownload } from "./SeoCsvDownload";

export const metadata: Metadata = {
    title: { absolute: "SEO report (internal)" },
    description: "Private internal SEO audit for Turbospare pages, metadata, canonical URLs, crawlability, and sitemap coverage.",
    alternates: { canonical: "/seo-details" },
    robots: { index: false, follow: false, nocache: true },
};

type Keyword = {
    term: string;
    intent: "informational" | "commercial" | "transactional" | "navigational";
    priority: "high" | "medium" | "low";
    targetPath: string;
};

// Keep this aligned with Turbospare's published pages and keyword map in README.md.
const KEYWORDS: Keyword[] = [
    { term: "aircraft and turbine parts", intent: "commercial", priority: "high", targetPath: "/" },
    { term: "turbine spare parts", intent: "commercial", priority: "high", targetPath: "/" },
    { term: "turbine and aircraft spare parts by category", intent: "commercial", priority: "high", targetPath: "/categories" },
    { term: "turbine engine components", intent: "transactional", priority: "high", targetPath: "/products/turbine-engine-components" },
    { term: "aircraft spare parts", intent: "transactional", priority: "high", targetPath: "/products/aircraft-spare-parts" },
    { term: "engine accessories", intent: "transactional", priority: "medium", targetPath: "/products/engine-accessories" },
    { term: "request a quote", intent: "transactional", priority: "high", targetPath: "/request-a-quote" },
    { term: "traceability and documentation", intent: "informational", priority: "medium", targetPath: "/quality-compliance" },
    { term: "federal supply groups and classes", intent: "informational", priority: "medium", targetPath: "/federal-supply-groups" },
    { term: "about turbospare", intent: "navigational", priority: "low", targetPath: "/about" },
];

const COMPETITORS: string[] = []; // add only verified competitors
const MAX_PAGES = 50;
const GENERIC_ANCHORS = new Set(["click here", "here", "read more", "learn more", "more", "view", "link", "details"]);
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "CCBot"];

async function get(url: string) {
    const started = Date.now();
    try {
        const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
        const body = await res.text();
        const headerMap: Record<string, string> = Object.fromEntries(res.headers.entries());
        return { ok: res.ok, status: res.status, body, ms: Date.now() - started, headers: headerMap, finalUrl: res.url };
    } catch {
        return { ok: false, status: 0, body: "", ms: Date.now() - started, headers: {} as Record<string, string>, finalUrl: url };
    }
}

const decode = (s: string) =>
    s
        .replace(/&quot;/g, '"')
        .replace(/&#x27;|&#0?39;|&apos;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&");

const strip = (s: string) => decode(s.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function attrs(tag: string) {
    const out: Record<string, string> = {};
    for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
        out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? "");
    }
    return out;
}

function count(text: string, term: string) {
    const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return text.match(new RegExp(`(?<![\\p{L}\\p{N}])${safe}(?![\\p{L}\\p{N}])`, "giu"))?.length ?? 0;
}

function normalizeUrl(raw: string, base: string) {
    try {
        const u = new URL(raw, base);
        u.hash = "";
        if (u.pathname.length > 1 && u.pathname.endsWith("/")) u.pathname = u.pathname.slice(0, -1);
        return u.toString();
    } catch {
        return raw;
    }
}

const sitemapLocs = (xml: string) => [...xml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map((m) => decode(m[1]));

async function analyze(url: string) {
    const res = await get(url);
    const html = res.body.replace(/<!--[\s\S]*?-->/g, "");
    const markup = html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, " ");
    const tags = (name: string) => (markup.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? []).map(attrs);
    const metas = tags("meta");
    const meta = (key: string) =>
        metas.find((m) => (m.name ?? m.property)?.toLowerCase() === key)?.content?.trim() ?? "";
    const headings = (n: number) =>
        [...markup.matchAll(new RegExp(`<h${n}\\b[^>]*>([\\s\\S]*?)</h${n}>`, "gi"))].map((m) => strip(m[1]));

    const title = strip(markup.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const bodyHtml = markup.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? "";
    const text = strip(bodyHtml);
    const wordList = text ? text.split(" ") : [];

    const images = tags("img");
    const missingAlt = images.filter((i) => i.alt === undefined).map((i) => i.src ?? "unknown");
    const missingDimensions = images.filter((i) => !i.width || !i.height).map((i) => i.src ?? "unknown");
    const legacyImages = images.filter((i) => /\.(bmp|tiff?)$/i.test((i.src ?? "").split("?")[0]));

    const internalLinks = new Set<string>();
    const externalLinks = new Set<string>();
    const nofollowLinks: string[] = [];
    const genericAnchorLinks: string[] = [];
    const linkDetails: { source: string; destination: string; type: "internal" | "external"; anchorText: string; rel: string }[] = [];
    let emptyHrefCount = 0;

    for (const m of bodyHtml.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
        const a = attrs(`<a ${m[1]}>`);
        const anchor = strip(m[2]);
        const href = a.href?.trim() ?? "";
        if (!href || href === "#" || href.toLowerCase().startsWith("javascript:")) {
            emptyHrefCount++;
            continue;
        }
        if (GENERIC_ANCHORS.has(anchor.toLowerCase())) genericAnchorLinks.push(`"${anchor}" -> ${href}`);
        if (/\b(nofollow|sponsored|ugc)\b/i.test(a.rel ?? "")) nofollowLinks.push(`${href} (${a.rel})`);
        try {
            const u = new URL(href, url);
            if (!u.protocol.startsWith("http")) continue;
            if (u.host === new URL(url).host) {
                const destination = normalizeUrl(u.href, url);
                internalLinks.add(destination);
                linkDetails.push({ source: url, destination, type: "internal", anchorText: anchor, rel: a.rel ?? "" });
            } else {
                externalLinks.add(u.href);
                linkDetails.push({ source: url, destination: u.href, type: "external", anchorText: anchor, rel: a.rel ?? "" });
            }
        } catch { }
    }

    const linkTags = tags("link");
    const schemaTypes: string[] = [];
    let invalidJsonLdCount = 0;
    const collect = (node: unknown) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) return node.forEach(collect);
        const obj = node as Record<string, unknown>;
        for (const t of [obj["@type"]].flat()) if (typeof t === "string") schemaTypes.push(t);
        collect(obj["@graph"]);
    };
    for (const block of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
        try {
            collect(JSON.parse(block[1].trim()));
        } catch {
            invalidJsonLdCount++;
        }
    }

    const htmlBytes = Buffer.byteLength(res.body);
    const markupBytes = Buffer.byteLength(markup);
    return {
        url,
        normalizedUrl: normalizeUrl(url, url),
        status: res.status,
        ok: res.ok,
        finalUrl: res.finalUrl,
        responseMs: res.ms,
        htmlKB: Math.round(htmlBytes / 1024),
        // Exclude scripts, styles and hydration payloads so modern SSR pages are not flagged for JS size.
        textHtmlRatio: markupBytes ? Math.round((Buffer.byteLength(text) / markupBytes) * 100) : 0,
        contentType: res.headers["content-type"] ?? "",
        cacheControl: res.headers["cache-control"] ?? "",
        hsts: res.headers["strict-transport-security"] ?? "",
        csp: res.headers["content-security-policy"] ?? "",
        xFrameOptions: res.headers["x-frame-options"] ?? "",
        xContentType: res.headers["x-content-type-options"] ?? "",
        referrerPolicy: res.headers["referrer-policy"] ?? "",
        title,
        description: meta("description"),
        canonical: linkTags.find((l) => l.rel?.toLowerCase() === "canonical")?.href ?? "",
        robots: [meta("robots"), meta("googlebot"), res.headers["x-robots-tag"]].filter(Boolean).join("; "),
        language: attrs(html.match(/<html\b[^>]*>/i)?.[0] ?? "").lang ?? "",
        charset: metas.find((m) => m.charset)?.charset ?? res.headers["content-type"]?.match(/charset=([^\s;]+)/i)?.[1] ?? "",
        viewport: meta("viewport"),
        ogTitle: meta("og:title"),
        ogDescription: meta("og:description"),
        ogImage: meta("og:image"),
        ogUrl: meta("og:url"),
        ogType: meta("og:type"),
        twitterCard: meta("twitter:card"),
        twitterTitle: meta("twitter:title"),
        twitterDescription: meta("twitter:description"),
        twitterImage: meta("twitter:image"),
        hreflangs: linkTags.filter((l) => l.rel?.toLowerCase() === "alternate" && l.hreflang).map((l) => `${l.hreflang}: ${l.href}`),
        h1: headings(1),
        h2: headings(2),
        h3: headings(3),
        h4: headings(4),
        words: wordList.length,
        first100Words: wordList.slice(0, 100).join(" "),
        text,
        images: images.length,
        missingAlt,
        emptyAltCount: images.filter((i) => i.alt === "").length,
        missingDimensions,
        legacyImageCount: legacyImages.length,
        schemaTypes: [...new Set(schemaTypes)],
        invalidJsonLdCount,
        internalLinks: [...internalLinks],
        externalLinks: [...externalLinks],
        linkDetails,
        nofollowLinks,
        genericAnchorLinks,
        emptyHrefCount,
    };
}

type Page = Awaited<ReturnType<typeof analyze>>;
type Level = "High" | "Medium" | "Low";
type Issue = { level: Level; category: string; problem: string; fix: string; owner: string };

function findIssues(p: Page, all: Page[]): Issue[] {
    const out: Issue[] = [];
    const add = (level: Level, category: string, problem: string, fix: string, owner = "Developer") =>
        out.push({ level, category, problem, fix, owner });

    if (!p.ok) {
        add("High", "Crawlability", `Page did not load (HTTP ${p.status})`, "Restore the page or 301 redirect it to the closest relevant URL.");
        return out;
    }
    if (/noindex/i.test(p.robots)) add("High", "Indexing", "Page is blocked from indexing (noindex)", "Remove noindex if this page should rank.");
    if (/nofollow/i.test(p.robots)) add("Medium", "Indexing", "Page sets robots nofollow", "Allow links to be followed unless the restriction is intended.");
    if (!p.canonical) add("Medium", "Canonical", "Missing canonical tag", "Add a self-referencing canonical link.");
    else if (normalizeUrl(p.canonical, p.url) !== p.normalizedUrl)
        add("Medium", "Canonical", `Canonical points to a different URL (${p.canonical})`, "Match the final indexable URL unless consolidating duplicates.");
    if (normalizeUrl(p.finalUrl, p.url) !== p.normalizedUrl)
        add("Low", "Redirects", `URL redirects to ${p.finalUrl}`, "Point internal links and sitemap entries at the final URL.");

    if (!p.title) add("High", "Metadata", "Missing title tag", "Write a unique, descriptive title.", "SEO");
    else {
        if (p.title.length < 25) add("Low", "Metadata", `Title is very short (${p.title.length} chars)`, "Describe the page more fully.", "SEO");
        if (p.title.length > 60) add("Low", "Metadata", `Title exceeds 60 chars (${p.title.length})`, "Put the main keyword first.", "SEO");
        if (all.some((o) => o !== p && o.title === p.title)) add("Medium", "Metadata", "Duplicate title", "Write a distinct title for each page.", "SEO");
    }
    if (!p.description) add("Medium", "Metadata", "Missing meta description", "Write a 120–155 character summary.", "SEO");
    else {
        if (p.description.length < 70) add("Low", "Metadata", `Meta description is short (${p.description.length} chars)`, "Expand to 120–155 characters.", "SEO");
        if (p.description.length > 160) add("Low", "Metadata", `Meta description is long (${p.description.length} chars)`, "Trim to about 155 characters.", "SEO");
        if (all.some((o) => o !== p && o.description === p.description))
            add("Medium", "Metadata", "Duplicate meta description", "Give each page its own description.", "SEO");
    }

    if (!p.h1.length) add("High", "Content", "Missing H1 heading", "Add one clear H1 for the main topic.", "SEO / Developer");
    else if (p.h1.length > 1) add("Medium", "Content", `Multiple H1 headings (${p.h1.length})`, "Keep one main H1.");
    if (p.words > 300 && !p.h2.length) add("Low", "Content", "No H2 subheadings", "Break the content into sections.", "SEO");
    if (p.words < 200) add("Medium", "Content", `Thin content (${p.words} words)`, "Add useful detail that answers buyer questions.", "SEO");
    if (!p.viewport) add("High", "Mobile", "Missing viewport meta tag", "Add a width=device-width viewport tag.");
    if (!p.language) add("Low", "Accessibility", "Missing lang attribute", 'Set lang="en" or the right locale on the html element.');
    if (!p.charset) add("Low", "Technical", "Character encoding not declared", "Declare UTF-8.");
    if (p.responseMs > 1500) add("Medium", "Performance", `Slow server response (${p.responseMs} ms)`, "Improve caching and server rendering.");

    if (p.missingAlt.length) add("Medium", "Images", `${p.missingAlt.length} image(s) missing alt`, "Describe meaningful images; use empty alt for decorative ones.", "SEO / Developer");
    if (p.missingDimensions.length) add("Low", "Core Web Vitals", `${p.missingDimensions.length} image(s) missing width or height`, "Set dimensions to prevent layout shift.");
    if (p.legacyImageCount) add("Low", "Images", `${p.legacyImageCount} BMP or TIFF image(s)`, "Convert to WebP or AVIF.");

    if (p.internalLinks.length < 3) add("Medium", "Internal linking", `Few internal links (${p.internalLinks.length})`, "Link to related categories, compliance or quote pages.", "SEO");
    if (p.genericAnchorLinks.length) add("Low", "Internal linking", `${p.genericAnchorLinks.length} generic link text(s)`, "Use text that describes the destination.", "SEO");
    if (p.emptyHrefCount) add("Low", "Links", `${p.emptyHrefCount} link(s) with empty or "#" href`, "Use buttons for actions and links for real URLs.");

    if (p.invalidJsonLdCount) add("High", "Structured data", `${p.invalidJsonLdCount} invalid JSON-LD block(s)`, "Fix the JSON syntax.");
    if (!p.schemaTypes.length) add("Low", "Structured data", "No JSON-LD found", "Add schema that matches visible content.");
    if (!p.ogTitle || !p.ogDescription || !p.ogImage) add("Low", "Open Graph", "Incomplete Open Graph tags", "Add og:title, og:description and og:image.");
    if (!p.twitterCard) add("Low", "X card", "Missing twitter:card", "Add a twitter:card meta tag.");
    return out;
}

function parseAiBots(robotsTxt: string) {
    if (!robotsTxt) return AI_BOTS.map((bot) => ({ bot, status: "No robots.txt (allowed by default)" }));
    const lines = robotsTxt.split(/\r?\n/).map((l) => l.split("#")[0].trim()).filter(Boolean);
    return AI_BOTS.map((bot) => {
        let agents: string[] = [];
        let sawRule = false;
        const own: string[] = [];
        const wildcard: string[] = [];
        let named = false;
        for (const line of lines) {
            const [rawKey, ...rest] = line.split(":");
            if (!rest.length) continue;
            const key = rawKey.trim().toLowerCase();
            const value = rest.join(":").trim();
            if (key === "user-agent") {
                if (sawRule) {
                    agents = [];
                    sawRule = false;
                }
                agents.push(value.toLowerCase());
                if (value.toLowerCase() === bot.toLowerCase()) named = true;
            } else if (key === "allow" || key === "disallow") {
                sawRule = true;
                const rule = `${key}: ${value || "(empty)"}`;
                if (agents.includes(bot.toLowerCase())) own.push(rule);
                if (agents.includes("*")) wildcard.push(rule);
            }
        }
        // A group naming the bot replaces the wildcard group
        const rules = named ? own : wildcard;
        const blocked = rules.includes("disallow: /");
        return { bot, status: blocked ? "Blocked from the site root" : named ? `Custom rules (${own.join("; ")})` : "Allowed" };
    });
}

const GUIDE: string[][] = [
    ["Title tag", "Shown in browser tabs and usually as the search headline. Keep it unique, with key words first."],
    ["Meta description", "Summary that may appear under the headline. Affects clicks, not ranking directly."],
    ["Canonical URL", "Hints which URL to index when duplicates exist."],
    ["Robots and X-Robots-Tag", "Control indexing and link following through the page or HTTP header."],
    ["H1–H4 headings", "The topical outline for readers, screen readers and search engines."],
    ["Keyword placement", "Exact matches in title, H1, URL and opening text. There is no ideal density."],
    ["Text-to-HTML ratio", "An informational diagnostic only. There is no universal threshold, and it is not a ranking factor."],
    ["JSON-LD", "Structured data that can qualify pages for rich results."],
    ["AI crawlers and llms.txt", "robots.txt controls crawler access. llms.txt is an optional proposal with no guaranteed use."],
    ["Core Web Vitals", "Real-user loading, responsiveness and layout stability."],
];

const ROUTINE = [
    "Fix High issues first, then Medium and Low.",
    "Check each high-priority keyword appears naturally in the target page’s title, H1 and opening text.",
    "Keep sitemap pages returning 200, self-canonical and internally linked.",
    "Review Search Console weekly for indexing, canonical and Core Web Vitals problems.",
    "Reload this report after every deployment.",
];

type Section = { title: string; intro: string; head: string[]; rows: string[][] };
const SECTIONS: Section[] = [
    {
        title: "Technical checklist", intro: "Verify these alongside the automated checks.", head: ["Area", "Target standard", "Owner"], rows: [
            ["HTTPS and HSTS", "HTTP redirects to HTTPS and Strict-Transport-Security is set.", "Developer"],
            ["One host", "www and non-www resolve to a single host.", "Developer"],
            ["Trailing slashes", "One consistent URL format.", "Developer"],
            ["Status codes", "Live pages 200, moved 301, removed 404 or 410.", "Developer"],
            ["Filters and pagination", "Controlled so they do not create crawl traps.", "SEO and Developer"],
            ["Link depth", "Key pages reachable within about 3 clicks.", "SEO"],
        ]
    },
    {
        title: "Trust and content quality", intro: "B2B buyers need clear, verifiable information.", head: ["Dimension", "Standard"], rows: [
            ["Search intent", "Quote pages are easy to complete; information pages answer fully."],
            ["Compliance", "State only certifications that are held and can be verified."],
            ["Company details", "Legal name and contact details are easy to find."],
            ["Keyword overlap", "Each keyword has one primary page."],
        ]
    },
    {
        title: "Core Web Vitals targets", intro: "Measured at the 75th percentile of real visits. Check Search Console or PageSpeed Insights.", head: ["Metric", "Measures", "Good", "Needs improvement"], rows: [
            ["LCP", "Main content loading", "≤ 2.5 s", "2.5–4.0 s"],
            ["INP", "Responsiveness", "≤ 200 ms", "200–500 ms"],
            ["CLS", "Layout stability", "≤ 0.1", "0.1–0.25"],
        ]
    },
    {
        title: "KPI reporting", intro: "Compare each period with the previous one.", head: ["KPI", "Source", "Cadence"], rows: [
            ["Non-branded clicks, impressions, CTR and position", "Search Console", "Weekly"],
            ["Indexed and excluded URLs", "Search Console", "Weekly"],
            ["Organic landing page sessions", "GA4", "Monthly"],
            ["Organic quote requests", "GA4 or CRM", "Monthly"],
            ["Referring domains", "Search Console or a backlink tool", "Quarterly"],
        ]
    },
];

const badge: Record<string, string> = {
    High: "bg-red-100 text-red-800",
    Medium: "bg-amber-100 text-amber-800",
    Low: "bg-sky-100 text-sky-800",
    Yes: "bg-emerald-100 text-emerald-800",
    No: "bg-stone-100 text-stone-600",
};
const Badge = ({ value }: { value: string }) => (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge[value] ?? "bg-stone-100 text-ink-700"}`}>
        {value}
    </span>
);
const card = "rounded-xl border border-line bg-white p-5 shadow-sm";
const h2 = "mb-3 mt-10 text-xl font-semibold text-ink-900";

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
    return (
        <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
            <table className="w-full text-left text-sm">
                <thead className="bg-ink-50 text-ink-700">
                    <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                    {rows.map((r, i) => (
                        <tr key={i} className="hover:bg-paper">
                            {r.map((c, j) => <td key={j} className="whitespace-pre-line break-words px-4 py-3 align-top">{c}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default async function SeoDetailsPage() {
    // Basic auth guard
    const { SEO_USER, SEO_PASSWORD } = process.env;
    const expected = "Basic " + Buffer.from(`${SEO_USER}:${SEO_PASSWORD}`).toString("base64");
    if (!SEO_USER || !SEO_PASSWORD || (await headers()).get("authorization") !== expected) notFound();

    const abs = (path: string) => new URL(path, SITE.url).toString();
    const [robots, sitemap, llmsTxt] = await Promise.all([get(abs("/robots.txt")), get(abs("/sitemap.xml")), get(abs("/llms.txt"))]);
    let listed = sitemap.ok ? sitemapLocs(sitemap.body) : [];
    const isIndex = /<sitemapindex/i.test(sitemap.body);
    if (isIndex) {
        const children = await Promise.all(listed.slice(0, 10).map(get));
        listed = children.flatMap((r) => (r.ok ? sitemapLocs(r.body) : []));
    }

    const siteHost = new URL(SITE.url).host;
    const targets = KEYWORDS.map((k) => abs(k.targetPath));
    const samePages = listed.filter((u) => {
        try {
            return new URL(u, SITE.url).host === siteHost;
        } catch {
            return false;
        }
    });
    const urls = [...new Set([abs("/"), ...targets, ...samePages].map((u) => normalizeUrl(u, SITE.url)))].slice(0, MAX_PAGES);

    const pages: Page[] = [];
    for (let i = 0; i < urls.length; i += 5) pages.push(...(await Promise.all(urls.slice(i, i + 5).map(analyze))));

    const inbound = new Map<string, number>();
    for (const p of pages)
        for (const link of p.internalLinks)
            if (link !== p.normalizedUrl) inbound.set(link, (inbound.get(link) ?? 0) + 1);

    const home = normalizeUrl(abs("/"), SITE.url);
    const rank: Record<Level, number> = { High: 0, Medium: 1, Low: 2 };
    const issues = pages
        .flatMap((p) => {
            const found = findIssues(p, pages);
            if (p.ok && p.normalizedUrl !== home && !inbound.get(p.normalizedUrl))
                found.push({ level: "Medium", category: "Internal linking", problem: "No internal links found from checked pages", fix: "Link to it from navigation or relevant content.", owner: "SEO / Developer" });
            return found.map((i) => ({ ...i, url: p.url }));
        })
        .sort((a, b) => rank[a.level] - rank[b.level]);

    const keywords = KEYWORDS.map((k) => {
        const target = normalizeUrl(k.targetPath, SITE.url);
        const p = pages.find((x) => x.normalizedUrl === target);
        const has = (s = "") => (count(s, k.term) > 0 ? "Yes" : "No");
        const uses = count(p?.text ?? "", k.term);
        const density = p?.words ? ((uses * k.term.split(/\s+/).length * 100) / p.words).toFixed(2) : "0.00";
        return {
            ...k,
            inTitle: has(p?.title),
            inDescription: has(p?.description),
            inH1: has(p?.h1.join(" ")),
            inOpening: has(p?.first100Words),
            inSlug: has(k.targetPath.replace(/[-_/]+/g, " ")),
            uses: `${uses} (${density}%)`,
        };
    });

    const listedSet = new Set(listed.map((u) => normalizeUrl(u, SITE.url)));
    const missingFromSitemap = [...new Set(targets)].filter((t) => !listedSet.has(normalizeUrl(t, SITE.url)));
    const unlisted = pages.filter((p) => p.ok && !listedSet.has(p.normalizedUrl)).map((p) => p.url);
    const avgMs = pages.length ? Math.round(pages.reduce((sum, p) => sum + p.responseMs, 0) / pages.length) : 0;
    const totalWords = pages.reduce((sum, p) => sum + p.words, 0);
    const of = (n: number, total = pages.length) => `${n} of ${total}`;
    const list = (items: string[]) => items.join("\n") || "None";
    const reportTime = new Date().toISOString();
    const csvValue = (value: unknown) => {
        const text = Array.isArray(value) ? value.join(" | ") : String(value ?? "");
        const safe = /^[\s]*[=+@\-\t\r]/.test(text) ? `'${text}` : text;
        return `"${safe.replace(/"/g, '""')}"`;
    };
    const csvFile = (name: string, columns: string[], rows: unknown[][]) => ({
        name,
        csv: `\uFEFF${[columns, ...rows].map((row) => row.map(csvValue).join(",")).join("\r\n")}\r\n`,
    });

    const downloadFiles = [
        csvFile("01-executive-summary.csv", ["Report date (UTC)", "Measure", "Result", "How to interpret"], [
            [reportTime, "Website", SITE.url, "Canonical website origin configured for this project."],
            [reportTime, "Checked pages", pages.length, `Sample of up to ${MAX_PAGES} URLs from keyword targets and the sitemap.`],
            [reportTime, "Pages returning a successful HTTP response", pages.filter((p) => p.ok).length, "HTTP status is 2xx."],
            [reportTime, "Pages with no detected automated issues", pages.filter((p) => !issues.some((i) => i.url === p.url)).length, "No rules in this report flagged the page; this is not a ranking guarantee."],
            [reportTime, "High-priority issues", issues.filter((i) => i.level === "High").length, "Address crawl, indexability, or structured-data blockers first."],
            [reportTime, "Medium-priority issues", issues.filter((i) => i.level === "Medium").length, "Review for meaningful indexing, metadata, content, and link improvements."],
            [reportTime, "Low-priority issues", issues.filter((i) => i.level === "Low").length, "Lower-impact technical and content recommendations."],
            [reportTime, "Pages with JSON-LD", pages.filter((p) => p.schemaTypes.length > 0).length, "Count of checked pages with parsed JSON-LD schema types."],
            [reportTime, "Average response time (ms)", avgMs, "Measured by this report's server-side requests; varies by run and network."],
            [reportTime, "Words across checked pages", totalWords, "Visible text word count, including shared navigation and footer content."],
            [reportTime, "Keyword targets present in sitemap", `${targets.length - missingFromSitemap.length} of ${targets.length}`, "Based on exact normalized URL matching."],
            [reportTime, "XML sitemap URL count", listed.length, "Total URL entries read from the sitemap index's first 10 child files."],
            [reportTime, "robots.txt", robots.ok ? `Available (HTTP ${robots.status})` : `Unavailable (HTTP ${robots.status})`, "Crawler directives are listed in 12-robots-and-llms.csv."],
            [reportTime, "llms.txt", llmsTxt.ok ? `Available (HTTP ${llmsTxt.status})` : `Unavailable (HTTP ${llmsTxt.status})`, "Optional discovery document; it does not replace robots.txt."],
            [reportTime, "External analytics included", "No", "Search Console rankings, Google Analytics conversions, backlink data, and field Core Web Vitals are not accessible to this crawl."],
        ]),
        csvFile("02-page-seo-audit.csv", [
            "URL", "HTTP status", "Page loaded", "Final URL", "Canonical URL", "Canonical matches checked URL", "Robots directives", "Indexable by detected directives",
            "Title", "Title characters", "Meta description", "Description characters", "H1 headings", "H1 count", "H2 headings", "H3 headings", "H4 headings",
            "Visible word count", "Opening 100-word excerpt", "Language", "Character encoding", "Viewport", "Hreflang alternates", "Open Graph title", "Open Graph description", "Open Graph image", "Open Graph URL", "Open Graph type",
            "X card", "X title", "X description", "X image", "JSON-LD types", "Invalid JSON-LD blocks", "Images", "Images missing alt", "Images with empty alt", "Images missing dimensions", "Legacy BMP/TIFF images",
            "Internal link count", "External link count", "Nofollow/sponsored/UGC links", "Generic anchor links", "Empty or invalid href count", "Inbound links from checked pages", "Response time (ms)", "HTML size (KB)", "Text-to-markup ratio (informational %)", "Content type", "Cache-Control", "HSTS", "Content-Security-Policy", "X-Frame-Options", "X-Content-Type-Options", "Referrer-Policy",
        ], pages.map((p) => [
            p.url, p.status, p.ok ? "Yes" : "No", p.finalUrl, p.canonical, p.canonical ? normalizeUrl(p.canonical, p.url) === p.normalizedUrl ? "Yes" : "No" : "Not set", p.robots, p.ok && !/noindex/i.test(p.robots) ? "Yes" : "No",
            p.title, p.title.length, p.description, p.description.length, p.h1, p.h1.length, p.h2, p.h3, p.h4, p.words, p.first100Words, p.language, p.charset, p.viewport, p.hreflangs,
            p.ogTitle, p.ogDescription, p.ogImage, p.ogUrl, p.ogType, p.twitterCard, p.twitterTitle, p.twitterDescription, p.twitterImage, p.schemaTypes, p.invalidJsonLdCount, p.images, p.missingAlt, p.emptyAltCount, p.missingDimensions, p.legacyImageCount,
            p.internalLinks.length, p.externalLinks.length, p.nofollowLinks, p.genericAnchorLinks, p.emptyHrefCount, inbound.get(p.normalizedUrl) ?? 0, p.responseMs, p.htmlKB, p.textHtmlRatio, p.contentType, p.cacheControl, p.hsts, p.csp, p.xFrameOptions, p.xContentType, p.referrerPolicy,
        ])),
        csvFile("03-keyword-map.csv", ["Keyword", "Search intent", "Priority", "Target path", "Target URL", "Target page HTTP status", "Keyword uses", "Observed text density (%)", "In title", "In description", "In H1", "In opening 100 words", "In URL slug"], keywords.map((k) => {
            const target = normalizeUrl(k.targetPath, SITE.url);
            const page = pages.find((p) => p.normalizedUrl === target);
            const uses = count(page?.text ?? "", k.term);
            const density = page?.words ? ((uses * k.term.split(/\s+/).length * 100) / page.words).toFixed(2) : "0.00";
            return [k.term, k.intent, k.priority, k.targetPath, target, page?.status ?? "Not checked", uses, density, k.inTitle, k.inDescription, k.inH1, k.inOpening, k.inSlug];
        })),
        csvFile("04-issues-to-fix.csv", ["Priority", "Category", "URL", "Finding", "Suggested action", "Suggested owner"], issues.map((i) => [i.level, i.category, i.url, i.problem, i.fix, i.owner])),
        csvFile("05-link-inventory.csv", ["Source page", "Destination URL", "Link type", "Visible anchor text", "rel attribute"], pages.flatMap((p) => p.linkDetails.map((link) => [link.source, link.destination, link.type, link.anchorText, link.rel]))),
        csvFile("06-sitemap-coverage.csv", ["URL", "URL type", "In XML sitemap", "HTTP status if checked", "Keyword target", "Notes"], [
            ...[...new Set(targets)].map((url) => {
                const normalized = normalizeUrl(url, SITE.url);
                const page = pages.find((p) => p.normalizedUrl === normalized);
                const inSitemap = listedSet.has(normalized);
                return [url, "Tracked keyword target", inSitemap ? "Yes" : "No", page?.status ?? "Not checked", "Yes", inSitemap ? "Present in sitemap." : "Target URL is missing from the sitemap."];
            }),
            ...pages.filter((p) => !targets.some((url) => normalizeUrl(url, SITE.url) === p.normalizedUrl)).map((p) => [p.url, "Other checked page", listedSet.has(p.normalizedUrl) ? "Yes" : "No", p.status, "No", listedSet.has(p.normalizedUrl) ? "Present in sitemap." : "Checked page is not listed in sitemap."]),
        ]),
        csvFile("07-ai-crawler-access.csv", ["Crawler user-agent", "robots.txt assessment", "Interpretation"], parseAiBots(robots.ok ? robots.body : "").map((bot) => [bot.bot, bot.status, "Assessment based on this report's simple robots.txt parser; verify complex rule groups before changing crawler access."])),
        csvFile("08-technical-and-content-checklist.csv", ["Checklist", "Area or dimension", "Recommended standard", "Owner"], SECTIONS.slice(0, 2).flatMap((section) => section.rows.map((row) => [section.title, row[0], row[1], row[2] ?? "SEO / content team"]))),
        csvFile("09-kpis-and-core-web-vitals.csv", ["Reference", "Metric", "What it measures", "Good target", "Needs improvement / source", "Cadence or measurement method"], [
            ...SECTIONS[2].rows.map((row) => [SECTIONS[2].title, row[0], row[1], row[2], row[3], "Real-user data at the 75th percentile; check Search Console or PageSpeed Insights."]),
            ...SECTIONS[3].rows.map((row) => [SECTIONS[3].title, row[0], "Compare organic search performance with the previous period.", "Establish a baseline; assess trend.", `Source: ${row[1]}`, row[2]]),
        ]),
        csvFile("10-seo-glossary.csv", ["SEO term", "Plain-language explanation"], GUIDE),
        csvFile("11-release-maintenance-routine.csv", ["Step", "Recommended action"], ROUTINE.map((step, index) => [index + 1, step])),
        csvFile("12-robots-and-llms.txt.csv", ["Source file", "Line number", "Directive or content"], [
            ...(robots.ok ? robots.body.split(/\r?\n/) : ["robots.txt unavailable"]).map((line, index) => ["robots.txt", index + 1, line]),
            ...(llmsTxt.ok ? llmsTxt.body.split(/\r?\n/) : ["llms.txt unavailable"]).map((line, index) => ["llms.txt", index + 1, line]),
        ]),
    ];

    return (
        <div className="min-h-screen bg-paper text-muted">
            <header className="bg-gradient-to-r from-ink-900 to-leaf-900 text-white">
                <div className="mx-auto max-w-6xl px-4 py-10">
                    <h1 className="text-3xl font-bold !text-white">{SITE.name} — Internal SEO audit</h1>
                    <p className="mt-2 break-words text-leaf-100">
                        Checked {pages.length} pages on <a className="underline" href={SITE.url}>{SITE.url}</a> at {reportTime}. Reload to run the checks again.
                    </p>
                    <div className="mt-6">
                        <SeoCsvDownload files={downloadFiles} />
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8">
                <div className="grid gap-4 sm:grid-cols-4">
                    {(["High", "Medium", "Low"] as const).map((level) => (
                        <div key={level} className={card}>
                            <Badge value={level} />
                            <p className="mt-2 text-3xl font-bold text-ink-900">{issues.filter((i) => i.level === level).length}</p>
                            <p className="text-sm">{level} priority issues</p>
                        </div>
                    ))}
                    <div className={card}>
                        <p className="text-3xl font-bold text-ink-900">{pages.filter((p) => !issues.some((i) => i.url === p.url)).length} / {pages.length}</p>
                        <p className="text-sm">Pages with no detected issues</p>
                    </div>
                </div>

                <h2 className={h2}>Sitewide overview</h2>
                <Table head={["Measure", "Result"]} rows={[
                    ["Pages loading successfully", of(pages.filter((p) => p.ok).length)],
                    ["Indexable pages (no noindex)", of(pages.filter((p) => p.ok && !/noindex/i.test(p.robots)).length)],
                    ["Pages with JSON-LD", of(pages.filter((p) => p.schemaTypes.length).length)],
                    ["Average server response time", `${avgMs} ms`],
                    ["Total words on checked pages", totalWords.toLocaleString("en-US")],
                    ["Tracked keywords", KEYWORDS.length],
                    ["Keywords in target title", of(keywords.filter((k) => k.inTitle === "Yes").length, KEYWORDS.length)],
                    ["Keywords in target H1", of(keywords.filter((k) => k.inH1 === "Yes").length, KEYWORDS.length)],
                    ["Keywords in opening 100 words", of(keywords.filter((k) => k.inOpening === "Yes").length, KEYWORDS.length)],
                    ["robots.txt", robots.ok ? "Found" : `Not found (HTTP ${robots.status})`],
                    ["sitemap.xml", sitemap.ok ? `Found (${listed.length} URLs)` : `Not found (HTTP ${sitemap.status})`],
                    ["llms.txt (optional)", llmsTxt.ok ? "Found" : "Not found"],
                ]} />

                <h2 className={h2}>What to fix ({issues.length})</h2>
                {issues.length ? (
                    <Table head={["Level", "Category", "Page", "Problem", "How to fix", "Owner"]}
                        rows={issues.map((i) => [<Badge key="b" value={i.level} />, i.category, i.url, i.problem, i.fix, i.owner])} />
                ) : (
                    <p className={card}>No automated issues detected.</p>
                )}

                <h2 className={h2}>Keywords</h2>
                <p className="mb-3">Exact phrase matches only, including menu and footer text. Write naturally and avoid stuffing.</p>
                <Table head={["Keyword", "Intent", "Priority", "Target page", "In title", "In description", "In H1", "In opening 100 words", "In URL slug", "Uses (density)"]}
                    rows={keywords.map((k) => [
                        k.term, k.intent, k.priority, k.targetPath,
                        ...[k.inTitle, k.inDescription, k.inH1, k.inOpening, k.inSlug].map((v, i) => <Badge key={i} value={v} />),
                        k.uses,
                    ])} />
                <p className="mt-2">Competitors: {COMPETITORS.join(", ") || "none configured yet"}.</p>

                <h2 className={h2}>AI crawler access</h2>
                <Table head={["Crawler", "Status in robots.txt"]} rows={parseAiBots(robots.ok ? robots.body : "").map((b) => [b.bot, b.status])} />

                <h2 className={h2}>Every page</h2>
                {pages.map((p) => (
                    <article key={p.url} className={`${card} mb-4`}>
                        <h3 className="mb-3 break-words font-semibold text-ink-900">{p.url} (status {p.status})</h3>
                        <Table head={["Field", "Value"]} rows={[
                            ["Final URL", p.finalUrl],
                            ["Title", `${p.title || "Missing"} (${p.title.length} characters)`],
                            ["Meta description", `${p.description || "Missing"} (${p.description.length} characters)`],
                            ["Canonical", p.canonical || "Missing"],
                            ["Robots", p.robots || "No restriction found"],
                            ["Language / charset", `${p.language || "Missing"} / ${p.charset || "Missing"}`],
                            ["Viewport", p.viewport || "Missing"],
                            ["Hreflang", list(p.hreflangs)],
                            ["H1", list(p.h1)], ["H2", list(p.h2)], ["H3", list(p.h3)], ["H4", list(p.h4)],
                            ["Words / text-to-HTML", `${p.words} / ${p.textHtmlRatio}%`],
                            ["Opening 100 words", p.first100Words],
                            ["Open Graph", list([p.ogTitle, p.ogDescription, p.ogImage, p.ogUrl, p.ogType].filter(Boolean))],
                            ["X card", list([p.twitterCard, p.twitterTitle, p.twitterDescription, p.twitterImage].filter(Boolean))],
                            ["Structured data", p.schemaTypes.join(", ") || "None found"],
                            ["Images", `${p.images} total, ${p.missingAlt.length} without alt, ${p.emptyAltCount} with empty alt`],
                            ["Images without alt", list(p.missingAlt)],
                            ["Images without dimensions", list(p.missingDimensions)],
                            ["Inbound links from checked pages", inbound.get(p.normalizedUrl) ?? 0],
                            [`Internal links (${p.internalLinks.length})`, list(p.internalLinks)],
                            [`External links (${p.externalLinks.length})`, list(p.externalLinks)],
                            ["Nofollow, sponsored or UGC links", list(p.nofollowLinks)],
                            ["Generic link text", list(p.genericAnchorLinks)],
                            ["Response time / HTML size", `${p.responseMs} ms / ${p.htmlKB} KB`],
                            ["Content type", p.contentType], ["Cache-Control", p.cacheControl || "Not set"],
                            ["HSTS", p.hsts || "Not set"], ["CSP", p.csp || "Not set"],
                            ["X-Frame-Options", p.xFrameOptions || "Not set"], ["X-Content-Type-Options", p.xContentType || "Not set"],
                            ["Referrer-Policy", p.referrerPolicy || "Not set"],
                        ]} />
                    </article>
                ))}

                <h2 className={h2}>Sitemap and robots.txt</h2>
                <Table head={["Check", "Result"]} rows={[
                    ["Keyword target pages missing from sitemap", list(missingFromSitemap)],
                    ["Checked pages not listed in sitemap", list(unlisted)],
                ]} />
                <pre className="mt-3 overflow-x-auto rounded-xl bg-ink-900 p-4 text-sm text-ink-50">{robots.ok ? robots.body : "robots.txt not found"}</pre>
                {llmsTxt.ok && <pre className="mt-3 overflow-x-auto rounded-xl bg-ink-900 p-4 text-sm text-ink-50">{llmsTxt.body}</pre>}

                {SECTIONS.map((s) => (
                    <section key={s.title}>
                        <h2 className={h2}>{s.title}</h2>
                        <p className="mb-3">{s.intro}</p>
                        <Table head={s.head} rows={s.rows} />
                    </section>
                ))}

                <h2 className={h2}>SEO glossary</h2>
                <Table head={["Term", "Meaning"]} rows={GUIDE} />

                <h2 className={h2}>Release and maintenance routine</h2>
                <ol className={`${card} list-decimal space-y-2 pl-10`}>{ROUTINE.map((r) => <li key={r}>{r}</li>)}</ol>

                <h2 className={h2}>Scope and ownership</h2>
                <p className={card}>This audit reads server-rendered HTML, response headers, sitemap entries and robots.txt. It has no search volume, ranking, backlink or browser-rendered data, so use Search Console, GA4 and PageSpeed Insights too. The SEO team owns copy, keyword mapping and metadata wording. Send technical fixes to developers with the URL, current value and expected value.</p>
            </main>
        </div>
    );
}
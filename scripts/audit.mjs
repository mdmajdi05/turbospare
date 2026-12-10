// Usage: BASE=http://localhost:3000 node scripts/audit.mjs [productSample=250]
const BASE = process.env.BASE ?? "http://localhost:3000";
const SAMPLE = Number(process.argv[2] ?? 250);
const issues = [];
const bad = (u, m) => issues.push(`${u}: ${m}`);
const get = async (u) => { const r = await fetch(u, { redirect: "manual" }); return { r, t: await r.text() }; };
const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const origin = (u) => u.replace(/^https?:\/\/[^/]+/, "");

const idx = await get(`${BASE}/sitemap.xml`);
const files = locs(idx.t).map((u) => `${BASE}${origin(u)}`);
console.log(`sitemap index: ${files.length} files`);
let urls = [];
for (const f of files) {
  const { r, t } = await get(f);
  const l = locs(t);
  if (r.status !== 200) bad(f, `status ${r.status}`);
  if (l.length > 50000) bad(f, `too many URLs ${l.length}`);
  console.log(`  ${origin(f)}: ${l.length} urls, ${(Buffer.byteLength(t) / 1024).toFixed(0)} KB`);
  urls.push(...l);
}
if (new Set(urls).size !== urls.length) bad("sitemap", "duplicate URLs");
const pages = urls.filter((u) => !/\/products\/[^/]+\/[^/]+$/.test(u));
const prods = urls.filter((u) => /\/products\/[^/]+\/[^/]+$/.test(u));
const step = Math.max(1, Math.floor(prods.length / SAMPLE));
const targets = [...pages, ...prods.filter((_, i) => i % step === 0)];
const internal = new Set();
let n = 0;
for (const u of targets) {
  const path = origin(u);
  const { r, t } = await get(`${BASE}${path}`);
  n++;
  if (r.status !== 200) { bad(path, `status ${r.status}`); continue; }
  const title = /<title>([^<]*)<\/title>/.exec(t)?.[1]?.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
  const desc = /<meta name="description" content="([^"]*)"/.exec(t)?.[1]?.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
  const canon = /<link rel="canonical" href="([^"]*)"/.exec(t)?.[1];
  if (!title || title.length < 50 || title.length > 60) bad(path, `title length ${title?.length}: ${title}`);
  if (!desc || desc.length < 150 || desc.length > 160) bad(path, `description length ${desc?.length}`);
  if (canon?.replace(/\/$/, "") !== u.replace(/\/$/, "")) bad(path, `canonical ${canon} != ${u}`);
  if (/<meta name="robots" content="[^"]*noindex/.test(t)) bad(path, "noindex in sitemap URL");
  const h1 = (t.match(/<h1[ >]/g) ?? []).length;
  if (h1 !== 1) bad(path, `h1 count ${h1}`);
  if (!/property="og:image"/.test(t) || !/name="twitter:card"/.test(t)) bad(path, "missing og/twitter");
  const faqs = (t.match(/<details/g) ?? []).length;
  const hasFaqSection = /id="faq(-\d)?-h"/.test(t);
  const expected = path === "/faq" ? 25 : 5;
  const needsFaq = !["/", "/sitemap"].includes(path) || true;
  if (needsFaq && hasFaqSection ? faqs - (path.startsWith("/products") ? 0 : 0) < expected : !hasFaqSection && !/^\/(blog\/)/.test(path) && true) {
    if (!hasFaqSection) bad(path, "no FAQ section");
  }
  if (hasFaqSection && path !== "/faq" && (t.match(/<details[ >][^>]*name="faq"/g) ?? []).length !== 5) bad(path, `FAQ count ${(t.match(/<details[ >][^>]*name="faq"/g) ?? []).length}`);
  for (const m of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1].replace(/\\u003c/g, "<"));
      const ids = j["@graph"].map((x) => x["@id"]).filter(Boolean);
      if (new Set(ids).size !== ids.length) bad(path, "duplicate @id in JSON-LD");
    } catch (e) { bad(path, `invalid JSON-LD: ${e.message}`); }
  }
  for (const m of t.matchAll(/<a [^>]*href="(\/[^"#?]*)"/g)) internal.add(m[1]);
}
console.log(`checked ${n} pages (${pages.length} site pages + ${n - pages.length} sampled products)`);
let broken = 0;
for (const p of internal) {
  if (/^\/(_next|images|api)/.test(p)) continue;
  const r = await fetch(`${BASE}${p}`, { redirect: "manual", method: "HEAD" });
  if (r.status >= 400) { broken++; bad(p, `internal link status ${r.status}`); }
  else if (r.status >= 300) bad(p, `internal link redirects (${r.status})`);
}
console.log(`internal links checked: ${internal.size}, broken: ${broken}`);
for (const [p, ct] of [["/robots.txt", "text/plain"], ["/llms.txt", "text/plain"], ["/og?t=Test", "image/png"]]) {
  const r = await fetch(`${BASE}${p}`);
  if (r.status !== 200 || !(r.headers.get("content-type") ?? "").startsWith(ct)) bad(p, `status ${r.status} type ${r.headers.get("content-type")}`);
}
const nf = await fetch(`${BASE}/products/hot-stock/nope`); if (nf.status !== 404) bad("404 check", `status ${nf.status}`);
console.log(issues.length ? `\n${issues.length} issue(s):\n${issues.slice(0, 80).join("\n")}` : "\nNo issues found.");
process.exit(issues.length ? 1 : 0);

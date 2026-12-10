import { mkdirSync, writeFileSync } from "node:fs";
import { TYPES, FSG, CATEGORIES, BRANDS, INDUSTRIES, PLATFORMS } from "./taxonomy.mjs";

const PER_CATEGORY = Number(process.env.PRODUCTS_PER_CATEGORY ?? 140);
const out = (p, data) => writeFileSync(p, JSON.stringify(data, null, 1));
mkdirSync("data", { recursive: true });
mkdirSync("public/images/categories", { recursive: true });
mkdirSync("public/images/platforms", { recursive: true });

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261209);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pad = (n) => String(n).padStart(2, "0");

// ---------- products ----------
const brandBySlug = Object.fromEntries(BRANDS.map((b) => [b[0], b]));
const PREFIX = ["HS", "AE", "TC", "AS", "APU", "FS", "HY", "EL", "AV", "LG", "AA", "EA", "CN"];
const FORMS = ["assembly", "unit", "kit", "set"];
const LETTERS = "ABCDEFGHJKLMNPRSTUVW";
const used = new Set();
const products = [];
const t0 = Date.parse("2025-03-01"), t1 = Date.parse("2026-06-30"), t2 = Date.parse("2026-11-30");

CATEGORIES.forEach((c, ci) => {
  const [slug, , , , , , rfq, , typeKeys, brandSlugs] = c;
  for (let i = 0; i < PER_CATEGORY; i++) {
    const tk = typeKeys[i % typeKeys.length];
    const [typeName, noun, , , fsg, fsc, typeSlugOverride] = TYPES[tk];
    let pn;
    do pn = `${PREFIX[ci]}-${1000 + Math.floor(rand() * 9000)}${LETTERS[Math.floor(rand() * LETTERS.length)]}`;
    while (used.has(pn));
    used.add(pn);
    const brand = rand() < 0.2 ? null : brandBySlug[pick(brandSlugs)];
    const mfr = brand ? brand[2] : "Various";
    const mfrSlug = brand ? brand[0] : "various";
    let form = pick(FORMS);
    if (noun.split(" ").pop() === form) form = "assembly";
    const short = `${cap(noun)} ${form}`;
    const typeSlug = typeSlugOverride ?? typeName.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const desc = `${short}. To request a quote, provide ${rfq.slice(0, 3).join(", ").toLowerCase()}. Availability, fitment, pricing, and documentation are confirmed by quote.`;
    const created = t0 + Math.floor(rand() * (t1 - t0));
    const updated = created + Math.floor(rand() * (t2 - created));
    const id = `prod-${String(ci + 1)}${String(i + 1).padStart(3, "0")}`;
    const nsnPlaceholder = "";
    products.push({
      id,
      nsn: nsnPlaceholder,
      cage: "",
      partNumber: pn,
      description: desc,
      shortDescription: short,
      fsg,
      fsc,
      category: slug,
      manufacturer: mfr,
      manufacturerSlug: mfrSlug,
      condition: "Confirmed by quote",
      stockStatus: "Quote on request",
      quantityAvailable: null,
      unitPrice: null,
      currency: "USD",
      datasheetUrl: "",
      crossReferences: [],
      specifications: {
        material: "Provided on request",
        weight: "Provided on request",
        dimensions: "Provided on request",
        operatingTemp: "Provided on request",
        certifications: [],
      },
      tags: [slug, mfrSlug, typeSlug, "spare-parts"],
      createdAt: new Date(created).toISOString(),
      updatedAt: new Date(updated).toISOString(),
      slug: `${mfrSlug}-${pn.toLowerCase()}`,
      categorySlug: slug,
      typeSlug,
      type: typeName,
      displayTitle: short,
      aliases: [id, pn.toLowerCase()],
      keywords: `${slug} ${mfrSlug} ${typeSlug} ${pn.toLowerCase()} spare-parts`,
      recordDescription: desc,
      imageUrl: "",
      glyph: TYPES[tk][3],
    });
  }
});
out("data/products.json", products);

const countBy = (fn) => products.reduce((m, p) => ((m[fn(p)] = (m[fn(p)] ?? 0) + 1), m), {});
const byCat = countBy((p) => p.category);
const byFsg = countBy((p) => p.fsg);

// ---------- categories.json ----------
const typeSlugOf = (k) => TYPES[k][6] ?? TYPES[k][0].toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const industryIdBySlug = Object.fromEntries(INDUSTRIES.map((x, i) => [x[0], `ind-${pad(i + 1)}`]));
const catIndustries = (slug) => INDUSTRIES.filter((x) => x[6].includes(slug)).map((x) => industryIdBySlug[x[0]]);

const categories = {
  fsgCategories: FSG.map(([fsg, name, fsc, description, icon], i) => ({
    id: `cat-${pad(i + 1)}`, name, fsg, fsc, description, icon, partCount: byFsg[fsg] ?? 0,
  })),
  industries: INDUSTRIES.map(([slug, name, icon, description, longDescription, keyParts, categorySlugs, platformSlugs, rfqNote], i) => ({
    id: `ind-${pad(i + 1)}`, name, slug, icon, description, longDescription,
    partCount: categorySlugs.reduce((n, s) => n + (byCat[s] ?? 0), 0),
    keyParts, clients: [], categorySlugs, platformSlugs, rfqNote,
  })),
  productCategories: CATEGORIES.map(([slug, name, icon, description, paragraphs, applications, rfqChecklist, faqs, typeKeys, brandSlugs], i) => ({
    id: `prod-${pad(i + 1)}`, name, slug, type: "product", industryIds: catIndustries(slug), description,
    icon, longDescription: paragraphs, applications, rfqChecklist, faqs,
    types: typeKeys.map((k) => ({ slug: typeSlugOf(k), name: TYPES[k][0], noun: TYPES[k][1], role: TYPES[k][2] })),
    brandSlugs, partCount: byCat[slug] ?? 0,
  })),
  partCategories: BRANDS.map(([slug, name, maker, site, description], i) => ({
    id: `part-${pad(i + 1)}`, name, slug, type: "part", manufacturer: maker, officialSite: site, description,
    industryIds: [...new Set(CATEGORIES.filter((c) => c[9].includes(slug)).flatMap((c) => catIndustries(c[0])))],
    categorySlugs: CATEGORIES.filter((c) => c[9].includes(slug)).map((c) => c[0]),
    partCount: products.filter((p) => p.manufacturerSlug === slug).length,
  })),
};
out("data/categories.json", categories);

// ---------- site-categories.json (engine platforms) ----------
const platformCats = {
  lm: ["turbine-engine-components", "engine-accessories", "fuel-system-components", "hot-stock"],
  frame: ["turbine-engine-components", "hot-stock", "fuel-system-components", "avionics-components"],
  air: ["aircraft-engine-parts", "engine-accessories", "fuel-system-components", "aircraft-consumables"],
};
const siteCategories = PLATFORMS.map(([slug, name, group, maker, description, intro, features, kind]) => ({
  id: `cat-${slug}`, name, slug, group, maker, description, intro, partCount: null,
  image: `/images/platforms/${slug}.svg`, icon: kind === "air" ? "plane" : "cog", features,
  categorySlugs: platformCats[kind],
}));
out("data/site-categories.json", siteCategories);

// ---------- SVG art ----------
function discSvg(seed, blades, tone) {
  const r = rng(seed);
  const cx = 400, cy = 225;
  let g = "";
  for (let y = 0; y <= 450; y += 25) g += `<line x1="0" y1="${y}" x2="800" y2="${y}" stroke="#ffffff" stroke-opacity=".06"/>`;
  for (let x = 0; x <= 800; x += 25) g += `<line x1="${x}" y1="0" x2="${x}" y2="450" stroke="#ffffff" stroke-opacity=".06"/>`;
  let b = "";
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * 360;
    b += `<path transform="rotate(${a.toFixed(2)} ${cx} ${cy})" d="M${cx - 7} ${cy - 92} Q${cx - 11} ${cy - 150} ${cx - 3} ${cy - 186} L${cx + 5} ${cy - 186} Q${cx + 11} ${cy - 146} ${cx + 7} ${cy - 92} Z" fill="${tone}" fill-opacity=".85"/>`;
  }
  const rings = [92, 70, 44, 18].map((rad, i) => `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${i % 2 ? "#0B2540" : "#123556"}" stroke="${tone}" stroke-opacity=".7"/>`).join("");
  const dim = `<line x1="${cx - 186}" y1="${cy + 205}" x2="${cx + 186}" y2="${cy + 205}" stroke="${tone}" stroke-opacity=".6"/><line x1="${cx - 186}" y1="${cy + 198}" x2="${cx - 186}" y2="${cy + 212}" stroke="${tone}" stroke-opacity=".6"/><line x1="${cx + 186}" y1="${cy + 198}" x2="${cx + 186}" y2="${cy + 212}" stroke="${tone}" stroke-opacity=".6"/>`;
  const rot = Math.floor(r() * 360);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img" aria-label="Technical drawing of a bladed turbine disc"><rect width="800" height="450" fill="#0B2540"/>${g}<g transform="rotate(${rot} ${cx} ${cy})">${b}</g>${rings}${dim}</svg>`;
}
const tones = ["#7FD1B9", "#8FB8E8", "#A5D6A7", "#9DC4F0"];
siteCategories.forEach((p, i) => writeFileSync(`public/images/platforms/${p.slug}.svg`, discSvg(i * 977 + 13, 22 + (i % 5) * 4, tones[i % 4])));
categories.productCategories.forEach((c, i) => writeFileSync(`public/images/categories/${c.slug}.svg`, discSvg(i * 131 + 7, 18 + (i % 6) * 3, tones[(i + 1) % 4])));

console.log(`products: ${products.length}, categories: ${categories.productCategories.length}, platforms: ${siteCategories.length}`);

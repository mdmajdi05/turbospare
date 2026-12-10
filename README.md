# Turbospare: quotation-based B2B aviation & turbine spare parts site

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Redux Toolkit · TanStack Query. No cart, checkout or prices.

```bash
npm install
cp .env.example .env.local     # set NEXT_PUBLIC_SITE_URL to the real domain
npm run generate:data          # optional: regenerate dummy JSON in /data
npm run build && npm start
BASE=http://localhost:3000 npm run audit   # SEO / link / schema audit against a running server
```

## Company details (src/lib/site.ts)
Turbospare · sales@turbospare.com · +1 713-766-0381 · 12436 FM 1960 Rd W Unit #1480, Houston, TX 77065, USA.
The production domain is **assumed** to be `https://www.turbospare.com`; change `NEXT_PUBLIC_SITE_URL`.

## Quote flows
* **Forms** (`/request-a-quote`, `/contact`, product page): validate, then open `https://mail.google.com/mail/?view=cm&fs=1&to=sales@turbospare.com&su=…&body=…` with all fields in the body. Gmail links cannot carry attachments; the file name is added to the body and the user attaches it in Gmail.
* **Buttons / links**: open a popup (Redux `quote` slice) with copy-email and Gmail, Outlook, Yahoo, default-mail options, each as Web or App. Web links go straight to the provider compose URL with our address; app links use iOS URL schemes and Android `intent://` links (best effort: test on real devices).

## Sitemap chunking (50,000+ URLs)
`/sitemap.xml` is an index → `/sitemaps/pages.xml` + `/sitemaps/products-N.xml`. `SITEMAP_CHUNK` (default 40,000, max 50,000) sets URLs per file. Implemented with plain route handlers (no `generateSitemaps`), so there is no `[id]` / `__metadata_id__` slug conflict. Replace the data layer in `src/lib/data.ts` with your DB; product pages use `dynamicParams` + ISR so only 24 are built at build time.

## Data
`/data/*.json` is dummy data in your formats. **Part numbers, FSC codes and manufacturer lists are sample values.** `nsn`, `cage`, prices, stock and cross-references are intentionally empty/null and never displayed. Verify before launch.

## Keyword map
| Page | Primary | Secondary / long-tail | Intent |
|---|---|---|---|
| / | aircraft spare parts supplier | turbine spare parts, aviation parts RFQ | commercial |
| /products | aircraft parts catalogue | aerospace parts procurement, part number search | navigational/commercial |
| /products/aircraft-engine-parts | aircraft engine parts supplier | aircraft engine components, engine shop-visit parts | transactional |
| /products/turbine-engine-components | turbine engine components | turbine blades and vanes supplier, gas turbine spare parts | transactional |
| /products/apu-components | APU components supplier | APU starter generator, APU fuel control unit | transactional |
| /products/fuel-system-components | aircraft fuel system components | fuel nozzle, fuel pump exchange | transactional |
| /products/hydraulic-components | aircraft hydraulic components | hydraulic actuator, servo valve | transactional |
| /products/electrical-components | aircraft electrical components | generator, contactor | transactional |
| /products/avionics-components | avionics components supplier | flight instruments, control module | transactional |
| /products/landing-gear-components | landing gear components | shock strut, brake assembly | transactional |
| /products/aircraft-spare-parts | aircraft spare parts | structural fittings, access panels | transactional |
| /products/aircraft-accessories | aircraft accessories | air cycle machine, environmental valves | transactional |
| /products/engine-accessories | engine accessories | accessory gearbox, engine starter | transactional |
| /products/aircraft-consumables | aircraft consumables | O-rings, filter elements, hardware | transactional |
| /products/hot-stock | hot stock turbine parts | turbine part number check | transactional |
| /engine-platforms/* | LM2500 / LM6000 / PT6A / CFM56 … parts | model + "spare parts" | product-specific |
| /industries/* | {industry} spare parts | gas turbine parts for oil and gas | industry |
| /brands/* | {manufacturer} part numbers | independent supplier | product-specific |
| /federal-supply-groups | federal supply group list | FSC codes, NSN structure | informational |
| /blog/how-to-write-an-rfq… | aircraft parts RFQ | how to request a quote for aircraft parts | question |
| /blog/nsn-cage-code… | NSN CAGE code part number | what is an NSN | question |
| /blog/new-overhauled-serviceable… | aircraft part condition codes | what is FAA 8130-3 | question |

Volumes were **not** validated against a keyword tool (none was available here). Validate in Search Console / Ahrefs / Semrush.

## Known gaps
See the final report in the chat. Short version: copy lengths below target on some generated pages, verify domain/FSC/part data, homepage photography is externally hosted and needs internet access, FAQ schema is on by default (`SITE.faqSchema`).

## Visual refresh

Updated typography, palette, rounded components, responsive navigation, Lucide package icons and homepage turbine photograph. See `public/IMAGE-CREDITS.md` for image source and licence.

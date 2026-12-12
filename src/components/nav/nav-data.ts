export type NavMenu = "products" | "categories" | "brands";

export type NavItem = {
  label: string;
  href: string;
  /** Path used for active-route comparisons (defaults to href without the hash). */
  path?: string;
  menu?: NavMenu;
  match: "exact" | "prefix" | "products-sub";
};

/** Order: Home · Parts & Products · Categories · Brands · About · Blog · Contact */
export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", match: "exact" },
  { label: "Parts & Products", href: "/products", menu: "products", match: "products-sub" },
  { label: "Categories", href: "/categories", menu: "categories", match: "prefix" },
  { label: "Brands", href: "/brands", menu: "brands", match: "prefix" },
  { label: "About", href: "/about", match: "exact" },
  { label: "Blog", href: "/blog", match: "prefix" },
  { label: "Contact", href: "/contact", match: "exact" },
];

export type SimpleMenuLink = { name: string; href: string };
export type SimpleMenu = { heading: string; links: SimpleMenuLink[]; allHref: string; allLabel: string };


export function isNavActive(item: NavItem, pathname: string): boolean {
  const path = item.path ?? item.href.split("#")[0];
  switch (item.match) {
    case "exact":
      return pathname === path;
    case "prefix":
      return pathname === path || pathname.startsWith(`${path}/`);
    case "products-sub":
      return pathname === "/products" || pathname.startsWith("/products/");
  }
}

/* ------------------------------------------------------------------ */
/* "Parts & Products" mega menu: left rail + right panel + bottom strip */
/* ------------------------------------------------------------------ */

export type MegaLink = {
  name: string;
  href: string;
  /** Icon key understood by components/Icon.tsx. */
  icon: string;
  /** One-line description (only the first panel uses these). */
  desc?: string;
  /** "All …" style link: drawn in the accent colour with an arrow. */
  cta?: boolean;
};

export type MegaSection = {
  id: string;
  label: string;
  /** Small uppercase heading above the right-hand links. */
  heading: string;
  links: MegaLink[];
};

export type MegaStripItem = { label: string; icon: string };

export const MEGA_SECTIONS: MegaSection[] = [
  {
    id: "featured-lm",
    label: "Featured LM Platforms",
    heading: "Featured LM Platforms",
    links: [
      { name: "LM2500 Turbine Parts", href: "/categories/lm2500", icon: "flame", desc: "Browse components for the LM2500 platform" },
      { name: "LM6000 Turbine Parts", href: "/categories/lm6000", icon: "flame", desc: "LM6000 gas generator & power turbine spares" },
      { name: "LM9000 Turbine Parts", href: "/categories/lm9000", icon: "flame", desc: "LM9000 hot section & rotating components" },
      { name: "LMS100 Turbine Parts", href: "/categories/lms100", icon: "flame", desc: "LMS100 intercooled gas turbine spares" },
      { name: "LM500/LM1600 Turbine Parts", href: "/categories/lm500", icon: "flame", desc: "LM500 & LM1600 marine & industrial parts" },
    ],
  },
  {
    id: "ge-lm-series",
    label: "GE LM Series",
    heading: "GE LM Series",
    links: [
      { name: "LM2500", href: "/categories/lm2500", icon: "flame" },
      { name: "LM6000", href: "/categories/lm6000", icon: "flame" },
      { name: "LM9000", href: "/categories/lm9000", icon: "flame" },
      { name: "LMS100", href: "/categories/lms100", icon: "flame" },
      { name: "LM500", href: "/categories/lm500", icon: "anchor" },
      { name: "LM1600", href: "/categories/lm1600", icon: "flame" },
      { name: "All LM Series Parts", href: "/categories#aero-derivative-gas-turbines", icon: "arrow-up-right", cta: true },
    ],
  },
  {
    id: "manufacturer",
    label: "Parts by Manufacturer",
    heading: "Parts by Manufacturer",
    links: [
      { name: "GE Frame 5 | 6 | 7 | 9", href: "/categories/ge-frame-5-6-7-9", icon: "factory" },
      { name: "Siemens SGT | SGT-A | SGT-PAC", href: "/categories/siemens", icon: "factory" },
      { name: "Alstom", href: "/categories/alstom", icon: "factory" },
      { name: "Ansaldo Energia", href: "/categories/ansaldo", icon: "factory" },
      { name: "Solar Turbines", href: "/categories/solar-turbines", icon: "factory" },
      { name: "Bently Nevada", href: "/categories/bently-nevada", icon: "radio" },
      { name: "GE Modules", href: "/categories/ge-modules", icon: "cpu" },
      { name: "All Manufacturers", href: "/brands", icon: "arrow-up-right", cta: true },
    ],
  },
  {
    id: "turbine-controls",
    label: "Turbine Parts & Controls",
    heading: "Turbine Parts & Controls",
    links: [
      { name: "Turbine Blades & Nozzles", href: "/categories/blades-nozzles", icon: "fan" },
      { name: "Combustion Components", href: "/categories/combustion", icon: "flame" },
      { name: "Fuel Systems", href: "/categories/fuel-systems", icon: "fuel" },
      { name: "Control Systems (Mark V, VI, VIe)", href: "/categories/control-systems", icon: "cpu" },
      { name: "Bearings & Seals", href: "/categories/bearings-seals", icon: "circle-dot" },
      { name: "Sensors & Instrumentation", href: "/categories/sensors", icon: "gauge" },
      { name: "Accessory Components", href: "/products/engine-accessories", icon: "settings" },
      { name: "All Product Categories", href: "/products", icon: "arrow-up-right", cta: true },
    ],
  },
  {
    id: "procurement",
    label: "Smart Procurement Tools",
    heading: "Smart Procurement Tools",
    links: [
      { name: "Search by NSN Number", href: "/categories/nsn-parts", icon: "hash" },
      { name: "Search by CAGE Code", href: "/categories/cage-code", icon: "badge-check" },
      { name: "Advanced Filter Search", href: "/products#catalogue", icon: "sliders" },
      { name: "Cross-Reference Tool", href: "/categories/cross-reference", icon: "search" },
      { name: "Obsolete & Legacy Parts", href: "/categories/obsolete-parts", icon: "package" },
      { name: "Request a Quote", href: "/request-a-quote", icon: "send" },
      { name: "View All Categories", href: "/categories", icon: "arrow-up-right", cta: true },
    ],
  },
];

/** Informational strip under the panel (not links). */
export const MEGA_STRIP: MegaStripItem[] = [
  { label: "Part-number search", icon: "shield-check" },
  { label: "Browse by platform", icon: "award" },
  { label: "Request-based sourcing", icon: "clock" },
  { label: "Documentation requests", icon: "globe" },
];

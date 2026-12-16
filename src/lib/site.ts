export const SITE_EMAIL = "sales@turbospare.com";
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.turbospare.com";
const siteOrigin = new URL(configuredSiteUrl).origin;

export const SITE = {
  name: "Turbospare",
  legalName: "Turbospare",
  // Use one origin for metadata, canonical URLs, sitemaps and structured data.
  url: siteOrigin,
  email: SITE_EMAIL,
  phone: "+1 713-766-0381",
  phoneHref: "+17137660381",
  address: {
    street: "12436 FM 1960 Rd W Unit #1480",
    city: "Houston",
    region: "TX",
    postalCode: "77065",
    country: "US",
    countryName: "USA",
  },
  tagline: "Aircraft and turbine engine spare parts, quoted to your part number.",
  /** Emit FAQPage JSON-LD. Google limits FAQ rich results for most sites; markup stays valid and mirrors visible content. */
  faqSchema: true,
} as const;

export const SITE_URL = SITE.url;

export const ADDRESS_LINE = `${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.postalCode}, ${SITE.address.countryName}`;
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_LINE)}`;

export const abs = (path = "/") => new URL(path.startsWith("/") ? path : `/${path}`, SITE.url).toString();

export const MAIN_NAV = [
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Brands", href: "/brands" },
  { label: "Industries", href: "/industries" },
  { label: "Quality", href: "/quality-compliance" },
  { label: "Resources", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

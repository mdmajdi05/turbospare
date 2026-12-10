export type NavCategory = { slug: string; name: string; icon: string; partCount: number };

export type NavMenu = "products";

export type NavItem = {
  label: string;
  href: string;
  /** Path used for active-route comparisons (defaults to href without the hash). */
  path?: string;
  menu?: NavMenu;
  match: "exact" | "prefix" | "products-root" | "products-sub";
};

/** Reference order: Home · Parts & Products · Categories · Brands · About · Blog · Contact */
export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", match: "exact" },
  { label: "Parts & Products", href: "/products", menu: "products", match: "products-sub" },
  { label: "Categories", href: "/products#categories", path: "/products", match: "products-root" },
  { label: "Brands", href: "/brands", match: "prefix" },
  { label: "About", href: "/about", match: "exact" },
  { label: "Blog", href: "/blog", match: "prefix" },
  { label: "Contact", href: "/contact", match: "exact" },
];

export function isNavActive(item: NavItem, pathname: string): boolean {
  const path = item.path ?? item.href.split("#")[0];
  switch (item.match) {
    case "exact":
      return pathname === path;
    case "prefix":
      return pathname === path || pathname.startsWith(`${path}/`);
    case "products-root":
      return pathname === "/products";
    case "products-sub":
      return pathname.startsWith("/products/");
  }
}

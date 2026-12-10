"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, Search, X } from "lucide-react";
import { Logo } from "../Logo";
import { QuoteButton } from "../QuoteButton";
import { NavDropdown } from "./NavDropdown";
import { MobileMenu } from "./MobileMenu";
import { NAV_ITEMS, isNavActive, type NavCategory, type NavMenu } from "./nav-data";
import { SITE } from "@/lib/site";

type Props = {
  categories: NavCategory[];
};

export function Navbar({ categories }: Props) {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<NavMenu | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const desktopNavRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const closeOnHistory = () => setOpenMenu(null);
    window.addEventListener("popstate", closeOnHistory);
    return () => window.removeEventListener("popstate", closeOnHistory);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!desktopNavRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openMenu]);

  const closeMobile = () => {
    setMobileOpen(false);
    requestAnimationFrame(() => menuButtonRef.current?.focus());
  };

  return (
    <>
    <header
      className={`sticky top-0 z-50 border-y border-line/80 bg-white/95 backdrop-blur-xl transition-shadow duration-300 supports-[backdrop-filter]:bg-white/90 ${
        scrolled ? "shadow-header" : "shadow-none"
      }`}
    >
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-3 lg:grid lg:h-[5rem] lg:grid-cols-[1fr_auto_1fr] lg:gap-4">
        <Link
          href="/"
          aria-label="Turbospare home"
          className="flex shrink-0 items-center justify-self-start rounded-lg pr-25"
        >
          <Logo />
        </Link>

        <nav
          ref={desktopNavRef}
          aria-label="Main"
          className="hidden items-center justify-center gap-1 lg:flex xl:gap-3"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item, pathname);

            if (item.menu === "products") {
              return (
                <NavDropdown
                  key={item.label}
                  id="products-menu"
                  label={item.label}
                  active={active}
                  open={openMenu === "products"}
                  onOpen={() => setOpenMenu("products")}
                  onClose={() => setOpenMenu(null)}
                  columns={3}
                  align="left"
                  eyebrow="Catalogue"
                  heading="Parts & Products"
                  viewAll={{ href: "/products", label: "View all" }}
                  entries={categories.map((category) => ({
                    name: category.name,
                    href: `/products/${category.slug}`,
                    icon: category.icon,
                    meta: `${category.partCount} listings`,
                  }))}
                />
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-11 items-center rounded-lg px-1 py-2 text-[0.94rem] font-medium transition-colors duration-200 hover:text-leaf-700 xl:px-2.5 ${
                  active ? "text-leaf-800" : "text-ink-800"
                }`}
              >
                {item.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-1.5 bottom-1.5 h-0.5 rounded-full bg-leaf-600 transition-opacity duration-200 ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-1 justify-self-end sm:gap-1.5">
          <Link
            href="/products#catalogue"
            aria-label="Search the parts catalogue"
            className="hidden size-10 place-items-center rounded-full text-ink-700 transition-colors hover:bg-ink-50 hover:text-leaf-700 xl:grid"
          >
            <Search className="size-[1.05rem]" aria-hidden />
          </Link>
          <a
            href={`tel:${SITE.phoneHref}`}
            aria-label={`Call Turbospare on ${SITE.phone}`}
            className="hidden size-10 place-items-center rounded-full text-ink-700 transition-colors hover:bg-ink-50 hover:text-leaf-700 min-[1700px]:grid"
          >
            <Phone className="size-[1.05rem]" aria-hidden />
          </a>
          <QuoteButton
            iconOnly
            label="Request a quote"
            className="hidden min-h-10! size-10! px-0! sm:inline-flex xl:hidden"
          />
          <QuoteButton
            label="Request a quote"
            className="hidden min-h-10! px-4! text-[0.82rem]! xl:inline-flex"
          />
          <button
            ref={menuButtonRef}
            type="button"
            className="grid size-11 place-items-center rounded-full border border-line bg-white text-ink-900 shadow-sm transition-colors hover:border-leaf-500 hover:bg-leaf-50 hover:text-leaf-800 lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
    </header>

    <div id="mobile-nav">
      <MobileMenu open={mobileOpen} onClose={closeMobile} categories={categories} />
    </div>
    </>
  );
}

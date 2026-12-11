"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Mail, Package, Phone, X } from "lucide-react";
import { Logo } from "../Logo";
import { QuoteButton } from "../QuoteButton";
import { Icon } from "../Icon";
import { MEGA_SECTIONS, NAV_ITEMS, isNavActive } from "./nav-data";
import { SITE } from "@/lib/site";

type Props = {
  open: boolean;
  onClose: () => void;
};

function Accordion({
  label,
  icon,
  open,
  onToggle,
  children,
}: {
  label: string;
  icon: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const panelId = `mobile-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-[0.95rem] font-bold transition-colors ${
          open ? "bg-leaf-50 text-leaf-800" : "text-ink-900 hover:bg-ink-50"
        }`}
      >
        <span className="flex items-center gap-3">
          <span className={`grid size-8 place-items-center rounded-lg ${open ? "bg-white text-leaf-700" : "bg-ink-50 text-ink-600"}`}>
            {icon}
          </span>
          {label}
        </span>
        <ChevronDown className={`size-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div id={panelId} className="mb-2 ml-4 mt-1 border-l border-line pl-3">
          {children}
        </div>
      )}
    </li>
  );
}

export function MobileMenu({ open, onClose }: Props) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousPath = useRef(pathname);
  const [section, setSection] = useState<"products" | null>(null);

  const close = useCallback(() => {
    setSection(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => closeRef.current?.focus());
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    close();
  }, [pathname, close]);

  useEffect(() => {
    if (!open) return;
    const onResize = () => {
      if (window.innerWidth >= 1024) close();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, close]);

  function trapFocus(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Tab") return;
    const list = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ) ?? [],
    ).filter((element) => element.offsetParent !== null);
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const linkClass = (active: boolean) =>
    `flex min-h-12 items-center justify-between gap-3 rounded-xl px-3 text-[0.95rem] font-bold transition-colors ${
      active ? "bg-leaf-50 text-leaf-800" : "text-ink-900 hover:bg-ink-50 hover:text-leaf-700"
    }`;

  return (
    <div
      className={`fixed inset-0 z-[60] lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close menu"
        onClick={close}
        className={`absolute inset-0 bg-ink-950/55 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        inert={open ? undefined : true}
        onKeyDown={trapFocus}
        className={`absolute inset-y-0 right-0 flex w-[min(24rem,calc(100vw-1.5rem))] flex-col bg-white shadow-[0_0_60px_rgba(17,19,23,0.35)] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-[4.5rem] shrink-0 items-center justify-between gap-3 border-b border-line px-4">
          <Link href="/" aria-label="Turbospare home" onClick={close}>
            <Logo />
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="grid size-11 place-items-center rounded-full border border-line bg-white text-ink-800 shadow-sm transition-colors hover:border-leaf-500 hover:bg-leaf-50 hover:text-leaf-800"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <nav aria-label="Mobile" className="drawer-scroll flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              if (item.menu === "products") {
                return (
                  <Accordion
                    key={item.label}
                    label={item.label}
                    icon={<Package className="size-4" aria-hidden />}
                    open={section === "products"}
                    onToggle={() => setSection(section === "products" ? null : "products")}
                  >
                    <Link
                      href="/products"
                      onClick={close}
                      className="flex items-center justify-between rounded-lg px-2 py-2 text-sm font-bold text-leaf-800 hover:bg-white"
                    >
                      All products
                      <ArrowUpRight className="size-4" aria-hidden />
                    </Link>
                    {MEGA_SECTIONS.map((group) => (
                      <div key={group.id} className="mt-2">
                        <p className="px-2 pb-1 pt-1.5 text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-leaf-700">{group.label}</p>
                        <ul className="space-y-0.5">
                          {group.links.map((link) => (
                            <li key={link.name}>
                              <Link
                                href={link.href}
                                onClick={close}
                                className={`flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-semibold transition-colors hover:bg-white hover:text-leaf-800 ${
                                  link.cta ? "text-leaf-800" : "text-ink-700"
                                }`}
                              >
                                <Icon name={link.icon} className="size-4 shrink-0 text-leaf-700" />
                                {link.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </Accordion>
                );
              }
              return (
                <li key={item.href}>
                  <Link href={item.href} onClick={close} className={linkClass(isNavActive(item, pathname))}>
                    <span className="flex items-center gap-3">
                      {item.label}
                    </span>
                    <ArrowUpRight className="size-4 text-ink-600" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 rounded-2xl border border-line bg-ink-50/70 p-4">
            <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.15em] text-leaf-700">Talk to sourcing</p>
            <p className="mt-1 text-sm text-muted">Send a part number and equipment model for a written quote.</p>
            <div className="mt-3 grid gap-2" onClick={close}>
              <QuoteButton className="w-full" label="Request a quote" />
            </div>
            <div className="mt-3 grid gap-2 text-sm font-semibold">
              <a href={`tel:${SITE.phoneHref}`} className="inline-flex items-center gap-2 text-ink-800 hover:text-leaf-700">
                <Phone className="size-4 text-leaf-700" aria-hidden />
                {SITE.phone}
              </a>
              <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 break-all text-ink-800 hover:text-leaf-700">
                <Mail className="size-4 shrink-0 text-leaf-700" aria-hidden />
                {SITE.email}
              </a>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-muted">Mon–Fri · Houston, Texas</p>
        </nav>
      </aside>
    </div>
  );
}

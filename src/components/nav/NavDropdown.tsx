"use client";

import { useCallback, useEffect, useRef, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Gem } from "lucide-react";
import { Icon } from "../Icon";

type DropdownEntry = {
  name: string;
  href: string;
  icon?: string;
  meta?: string;
};

type Props = {
  id: string;
  label: string;
  active: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: (focusTrigger?: boolean) => void;
  entries: DropdownEntry[];
  columns: 2 | 3;
  align?: "left" | "center";
  eyebrow: string;
  heading: string;
  viewAll: { href: string; label: string };
  featured?: { href: string; label: string; text: string };
};

const focusableSelector = 'a[href], button:not([disabled])';

function getFocusable(panel: HTMLDivElement | null) {
  return Array.from(panel?.querySelectorAll<HTMLElement>(focusableSelector) ?? []);
}

export function NavDropdown({
  id,
  label,
  active,
  open,
  onOpen,
  onClose,
  entries,
  columns,
  align = "center",
  eyebrow,
  heading,
  viewAll,
  featured,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef(false);

  const items = () => getFocusable(panelRef.current);

  const focusFirst = useCallback(() => {
    requestAnimationFrame(() => getFocusable(panelRef.current)[0]?.focus());
  }, []);

  const requestClose = (focusTrigger = false) => {
    onClose(focusTrigger);
    if (focusTrigger) requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(() => {
    if (!open || !focusOnOpen.current) return;
    focusOnOpen.current = false;
    focusFirst();
  }, [open, focusFirst]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      requestClose(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // requestClose is derived from the current props and does not need a new listener per render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, onClose]);

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (open) focusFirst();
      else {
        focusOnOpen.current = true;
        onOpen();
      }
    }
  }

  function handlePanelKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const list = items();
    if (!list.length) return;
    const current = list.indexOf(document.activeElement as HTMLElement);
    event.preventDefault();
    if (event.key === "Home") list[0].focus();
    else if (event.key === "End") list[list.length - 1].focus();
    else if (event.key === "ArrowDown") list[(current + 1 + list.length) % list.length].focus();
    else list[(current - 1 + list.length) % list.length].focus();
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) requestClose(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={`${id}-panel`}
        onClick={() => (open ? requestClose(false) : onOpen())}
        onKeyDown={handleTriggerKeyDown}
        className={`relative flex min-h-11 items-center gap-1 rounded-lg px-1.5 py-2 text-[0.94rem] font-medium transition-colors duration-200 hover:text-leaf-700 xl:px-2.5 ${
          active || open ? "text-leaf-800" : "text-ink-800"
        }`}
      >
        {label}
        <ChevronDown
          className={`size-3.5 transition-transform duration-200 xl:size-4 ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
        <span
          aria-hidden
          className={`absolute inset-x-1.5 bottom-1.5 h-0.5 rounded-full bg-leaf-600 transition-opacity duration-200 ${
            active || open ? "opacity-100" : "opacity-0"
          }`}
        />
      </button>

      {open && (
        <div
          ref={panelRef}
          id={`${id}-panel`}
          role="menu"
          aria-label={heading}
          onKeyDown={handlePanelKeyDown}
          className={`absolute top-full z-50 mt-2 animate-scale-in rounded-2xl border border-line bg-white p-2 shadow-[0_28px_70px_-24px_rgba(17,19,23,0.4)] ${
            align === "center" ? "left-1/2 -translate-x-1/2" : "left-0"
          } ${
            columns === 3 ? "w-[min(44rem,calc(100vw-2rem))]" : "w-[min(36rem,calc(100vw-2rem))]"
          }`}
        >
          <div className="flex items-start justify-between gap-6 border-b border-line px-3 pb-3 pt-2">
            <div>
              <p className="text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-leaf-700">{eyebrow}</p>
              <p className="mt-0.5 font-display text-lg font-extrabold tracking-tight text-ink-900">{heading}</p>
            </div>
            <Link
              href={viewAll.href}
              role="menuitem"
              onClick={() => requestClose(false)}
              className="mt-1 inline-flex shrink-0 items-center gap-1 text-[0.78rem] font-bold text-leaf-800 transition-colors hover:text-leaf-900"
            >
              {viewAll.label}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <div className={`mt-1 grid gap-0.5 ${columns === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {entries.map((entry) => (
              <Link
                key={entry.href}
                href={entry.href}
                role="menuitem"
                onClick={() => requestClose(false)}
                className="group flex min-w-0 items-start gap-2.5 rounded-xl px-2.5 py-2 transition-colors duration-150 hover:bg-ink-50 focus-visible:bg-ink-50"
              >
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-leaf-50 text-leaf-700 transition-colors group-hover:bg-white">
                  <Icon name={entry.icon ?? "package"} className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[0.8rem] font-bold leading-tight text-ink-900 group-hover:text-leaf-800">
                    {entry.name}
                  </span>
                  {entry.meta && <span className="mt-0.5 block text-[0.66rem] font-medium text-muted">{entry.meta}</span>}
                </span>
              </Link>
            ))}
          </div>

          {featured && (
            <div className="mx-1 mb-1 mt-2 flex items-center justify-between gap-4 rounded-xl border border-leaf-200/70 bg-leaf-50 px-3 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-leaf-700 shadow-sm">
                  <Gem className="size-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.78rem] font-extrabold text-ink-900">{featured.label}</span>
                  <span className="block truncate text-[0.66rem] text-muted">{featured.text}</span>
                </span>
              </div>
              <Link
                href={featured.href}
                role="menuitem"
                onClick={() => requestClose(false)}
                className="inline-flex shrink-0 items-center gap-1 text-[0.74rem] font-bold text-leaf-800 hover:text-leaf-900"
              >
                Explore
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

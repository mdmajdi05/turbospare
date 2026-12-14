"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Icon } from "../Icon";
import type { MegaSection, MegaStripItem } from "./nav-data";

type Props = {
  id: string;
  label: string;
  active: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: (focusTrigger?: boolean) => void;
  sections: MegaSection[];
  strip: MegaStripItem[];
};

const focusableSelector = "a[href], button:not([disabled])";

/** Hover-intent timings (ms): a short open delay avoids accidental flyouts, a longer close delay lets the pointer cross to the panel. */
const HOVER_OPEN_DELAY = 80;
const HOVER_CLOSE_DELAY = 220;

function getFocusable(root: HTMLElement | null) {
  return Array.from(root?.querySelectorAll<HTMLElement>(focusableSelector) ?? []);
}

/**
 * "Parts & Products" mega menu: a left rail of groups, a right panel with that group's links,
 * and an informational strip along the bottom. Hovering, focusing or clicking a rail item swaps the panel.
 * The whole menu opens when a mouse hovers the trigger (and closes shortly after the pointer leaves);
 * click, touch and keyboard (ArrowDown / Escape) continue to work.
 */
export function MegaMenu({ id, label, active, open, onOpen, onClose, sections, strip }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** True while the menu is open only because of hover; a click "pins" it open by clearing this. */
  const openedByHover = useRef(false);
  const [current, setCurrent] = useState(0);
  const section = sections[current] ?? sections[0];

  const focusFirst = useCallback(() => {
    requestAnimationFrame(() => getFocusable(panelRef.current)[0]?.focus());
  }, []);

  const clearHoverTimer = () => {
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const requestClose = (focusTrigger = false) => {
    clearHoverTimer();
    onClose(focusTrigger);
    if (focusTrigger) requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(
    () => () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!open) openedByHover.current = false;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setCurrent(0);
    if (!focusOnOpen.current) return;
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

  function handlePointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return; // touch / pen keep tap-to-toggle
    clearHoverTimer();
    if (open) return;
    hoverTimer.current = setTimeout(() => {
      openedByHover.current = true;
      onOpen();
    }, HOVER_OPEN_DELAY);
  }

  function handlePointerLeave(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    clearHoverTimer();
    // Only auto-close menus that hover opened; click- or keyboard-opened menus stay until dismissed.
    if (!open || !openedByHover.current) return;
    hoverTimer.current = setTimeout(() => onClose(false), HOVER_CLOSE_DELAY);
  }

  function handleTriggerClick() {
    clearHoverTimer();
    if (open && openedByHover.current) {
      openedByHover.current = false; // pin it open instead of closing what the user is looking at
      return;
    }
    if (open) requestClose(false);
    else onOpen();
  }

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
    const target = document.activeElement as HTMLElement | null;
    const rail = getFocusable(panelRef.current?.querySelector("[data-rail]") as HTMLElement | null);
    const links = getFocusable(linksRef.current);

    if (event.key === "ArrowRight" && target && rail.includes(target)) {
      event.preventDefault();
      links[0]?.focus();
      return;
    }
    if (event.key === "ArrowLeft" && target && links.includes(target)) {
      event.preventDefault();
      rail[current]?.focus();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    // Up / Down move within whichever column has focus.
    const list = target && links.includes(target) ? links : rail;
    if (!list.length) return;
    const index = target ? list.indexOf(target) : -1;
    event.preventDefault();
    if (event.key === "Home") list[0].focus();
    else if (event.key === "End") list[list.length - 1].focus();
    else if (event.key === "ArrowDown") list[(index + 1 + list.length) % list.length].focus();
    else list[(index - 1 + list.length) % list.length].focus();
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) requestClose(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        className={`relative flex min-h-11 items-center gap-1 rounded-lg px-1.5 py-2 text-[0.94rem] font-medium transition-colors duration-200 hover:text-leaf-700 xl:px-2.5 ${active || open ? "text-leaf-800" : "text-ink-800"
          }`}
      >
        {label}
        <ChevronDown
          className={`size-3.5 transition-transform duration-200 xl:size-4 ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
        <span
          aria-hidden
          className={`absolute inset-x-1.5 bottom-1.5 h-0.5 rounded-full bg-leaf-600 transition-opacity duration-200 ${active || open ? "opacity-100" : "opacity-0"
            }`}
        />
      </button>

      {open && (
        /* pt-2 (not a margin) keeps the pointer inside the menu while it crosses the gap under the trigger */
        <div className="absolute left-0 top-full z-50 w-[min(58rem,calc(100vw-2rem))] pt-2">
        <div
          ref={panelRef}
          id={`${id}-panel`}
          aria-label={label}
          onKeyDown={handlePanelKeyDown}
          className="w-full animate-scale-in overflow-hidden rounded-2xl border border-line bg-white shadow-[0_28px_70px_-24px_rgba(17,19,23,0.4)]"
        >
          <div className="grid grid-cols-[15rem_minmax(0,1fr)]">
            {/* Left rail */}
            <ul data-rail className="space-y-1 border-r border-line bg-ink-50 p-2.5">
              {sections.map((s, i) => {
                const selected = i === current;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      aria-current={selected ? "true" : undefined}
                      aria-controls={`${id}-${s.id}`}
                      onMouseEnter={() => setCurrent(i)}
                      onFocus={() => setCurrent(i)}
                      onClick={() => setCurrent(i)}
                      className={`flex w-full items-center justify-between gap-1 rounded-xl px-4 py-4 text-left text-[0.8rem] font-bold leading-tight transition-colors duration-150 ${selected
                          ? "bg-white text-leaf-800 shadow-sm ring-1 ring-leaf-200/70"
                          : "text-ink-900 hover:bg-white/70 hover:text-leaf-800"
                        }`}
                    >
                      {s.label}
                      <ChevronRight className={`size-3.5 shrink-0 ${selected ? "text-leaf-700" : "text-ink-600"}`} aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Right panel */}
            <div id={`${id}-${section.id}`} role="region" aria-label={section.heading} className="min-w-0 p-3.5">
              <p className="px-1 text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-leaf-700">{section.heading}</p>
              <div ref={linksRef} className="mt-2.5 grid grid-cols-2 gap-x-1 gap-y-0.5">
                {section.links.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => requestClose(false)}
                    className={`group flex min-w-0 gap-2.5 rounded-xl px-2.5 py-2 transition-colors duration-150 hover:bg-ink-50 focus-visible:bg-ink-50 ${link.desc ? "items-start" : "items-center"
                      }`}
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-lg transition-colors ${link.cta
                          ? "bg-leaf-700 text-white group-hover:bg-leaf-800"
                          : "bg-leaf-50 text-leaf-700 group-hover:bg-white group-hover:ring-1 group-hover:ring-leaf-200"
                        }`}
                    >
                      <Icon name={link.icon} className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block text-[0.8rem] font-bold leading-tight group-hover:text-leaf-800 ${link.cta ? "text-leaf-800" : "text-ink-900"
                          } ${link.desc ? "" : "truncate"}`}
                      >
                        {link.name}
                      </span>
                      {link.desc && <span className="mt-0.5 block text-[0.66rem] font-medium leading-snug text-muted">{link.desc}</span>}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom strip */}
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-line bg-ink-50 px-4 py-2.5">
            {strip.map((s) => (
              <li key={s.label} className="flex items-center gap-1.5 text-[0.66rem] font-semibold text-ink-700">
                <Icon name={s.icon} className="size-3.5 text-leaf-700" />
                {s.label}
              </li>
            ))}
          </ul>
        </div>
        </div>
      )}
    </div>
  );
}
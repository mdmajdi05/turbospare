import type { Platform } from "./types";

/**
 * Display structure for /categories, matching https://aeroturbinespare.com/categories:
 * the same group names, the same group order and the same card order inside each group.
 * It is applied on top of src/data/site-categories.json, so regenerating that file does not undo it.
 */

/** Groups in display order. "Aircraft Engines" holds the turboprop / turbofan families Turbospare also supports. */
export const GROUP_ORDER = [
  "Aero-Derivative Gas Turbines",
  "Heavy-Duty Gas Turbines",
  "Aircraft Engines",
  "Turbine Hot Gas Path",
  "Control & Monitoring",
  "Rotating & Support Components",
  "Power Generation & Auxiliary",
  "Procurement Services",
  "Aviation Test Equipment",
  "Turbine Spare Parts",
] as const;

/** Source group in the JSON -> display group. */
const GROUP_ALIAS: Record<string, string> = {
  "Heavy-Duty Industrial Gas Turbines": "Heavy-Duty Gas Turbines",
  "Aircraft Turboprop Engines": "Aircraft Engines",
  "Aircraft Turbofan Engines": "Aircraft Engines",
};

/** Card titles as they read on the reference page. */
const NAME_OVERRIDE: Record<string, string> = {
  "ge-frame-5-6-7-9": "Heavy-Duty GE Frame 5/6/7/9 Parts",
  siemens: "Heavy-Duty Siemens SGT Parts",
  alstom: "Heavy-Duty Alstom Gas Turbine Parts",
  ansaldo: "Heavy-Duty Ansaldo Energia Parts",
  "solar-turbines": "Heavy-Duty Solar Turbines Parts",
  "rolls-royce": "Heavy-Duty Rolls-Royce Turbine Parts",
  combustion: "Turbine Combustion Systems",
  "fuel-systems": "Turbine Fuel Systems & Injection",
  "transition-pieces": "Turbine Transition Pieces & Ducts",
};

/** Card order inside a group (slugs not listed keep the JSON order after these). */
const CARD_ORDER = [
  "lm2500", "lm6000", "lm9000", "lms100", "lm500", "lm1600",
  "ge-frame-5-6-7-9", "siemens", "alstom", "ansaldo", "solar-turbines", "rolls-royce",
];

/** Groups with more than this many categories render as a compact list (like the reference) instead of cards. */
export const CARD_GROUP_LIMIT = 12;

export type CategoryGroup = {
  name: string;
  /** URL-safe id used for #anchors and filter tabs. */
  id: string;
  items: Platform[];
  asCards: boolean;
  subtitle: string;
};

export const groupId = (name: string) =>
  name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const SUBTITLE: Record<string, string> = {
  "Aero-Derivative Gas Turbines": "GE LM-series and related aero-derivative platforms",
  "Heavy-Duty Gas Turbines": "Frame, SGT, Alstom, Ansaldo, Solar and Rolls-Royce industrial units",
  "Aircraft Engines": "Turboprop and turbofan engine families",
  "Turbine Hot Gas Path": "Blades, nozzles, combustion and fuel hardware",
  "Control & Monitoring": "Speedtronic, Bently Nevada, sensors, actuators and protection",
  "Rotating & Support Components": "Bearings, seals, lube oil and air inlet",
  "Power Generation & Auxiliary": "Generator, excitation and heat recovery parts",
  "Procurement Services": "NSN, CAGE, obsolete, quick-ship and cross-reference sourcing",
  "Aviation Test Equipment": "Ground, avionics and flight-line test sets",
  "Turbine Spare Parts": "Broad product families across the catalogue",
};

export function normalizePlatform(p: Platform): Platform {
  return { ...p, group: GROUP_ALIAS[p.group] ?? p.group, name: NAME_OVERRIDE[p.slug] ?? p.name };
}

export function buildGroups(all: Platform[]): CategoryGroup[] {
  const rank = (slug: string) => {
    const i = CARD_ORDER.indexOf(slug);
    return i === -1 ? CARD_ORDER.length : i;
  };
  const names = [...new Set([...GROUP_ORDER, ...all.map((p) => p.group)])];
  return names
    .map((name) => {
      const items = all
        .map((p, idx) => ({ p, idx }))
        .filter(({ p }) => p.group === name)
        .sort((a, b) => rank(a.p.slug) - rank(b.p.slug) || a.idx - b.idx)
        .map(({ p }) => p);
      return {
        name,
        id: groupId(name),
        items,
        asCards: items.length <= CARD_GROUP_LIMIT,
        subtitle: SUBTITLE[name] ?? "",
      };
    })
    .filter((g) => g.items.length > 0);
}

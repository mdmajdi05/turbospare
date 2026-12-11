import {
  Plane, Zap, Flame, Cog, Wrench, Fuel, Droplets, Plug, Radio, ArrowDownToLine, Fan, Settings2, Package, Settings,
  CircleDot, Gauge, Cpu, Anchor, TowerControl, Send, Shield, Factory, ArrowUpRight, Hash, BadgeCheck, SlidersHorizontal,
  Search, ShieldCheck, Award, Clock, Globe, Activity, Thermometer, RotateCw, Pipette, type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  plane: Plane, zap: Zap, flame: Flame, cog: Cog, wrench: Wrench, fuel: Fuel, droplets: Droplets, plug: Plug, radio: Radio,
  "arrow-down-to-line": ArrowDownToLine, fan: Fan, "settings-2": Settings2, package: Package, settings: Settings,
  "circle-dot": CircleDot, gauge: Gauge, cpu: Cpu, anchor: Anchor, "tower-control": TowerControl, send: Send, shield: Shield,
  factory: Factory, valve: Settings2,
  // Category + menu icons (previously fell back to a cog).
  "arrow-up-right": ArrowUpRight, hash: Hash, "badge-check": BadgeCheck, badgecheck: BadgeCheck, sliders: SlidersHorizontal,
  search: Search, "shield-check": ShieldCheck, award: Award, clock: Clock, globe: Globe, activity: Activity,
  thermometer: Thermometer, rotate: RotateCw, pipette: Pipette,
};

export function Icon({ name, className = "size-5" }: { name: string; className?: string }) {
  const C = MAP[name] ?? Cog;
  return <C className={className} aria-hidden strokeWidth={1.6} />;
}

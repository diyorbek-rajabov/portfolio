import {
  AppWindow,
  Boxes,
  Braces,
  Cloud,
  Code,
  Cpu,
  Database,
  Gauge,
  Globe,
  Layers,
  Layout,
  LineChart,
  Lock,
  Palette,
  Rocket,
  Server,
  Smartphone,
  Sparkles,
  Terminal,
  Workflow,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/** Curated set of icons that admins can reference by name (keeps the bundle small). */
export const ICONS: Record<string, LucideIcon> = {
  "app-window": AppWindow,
  boxes: Boxes,
  braces: Braces,
  cloud: Cloud,
  code: Code,
  cpu: Cpu,
  database: Database,
  gauge: Gauge,
  globe: Globe,
  layers: Layers,
  layout: Layout,
  "line-chart": LineChart,
  lock: Lock,
  palette: Palette,
  rocket: Rocket,
  server: Server,
  smartphone: Smartphone,
  sparkles: Sparkles,
  terminal: Terminal,
  workflow: Workflow,
  wrench: Wrench,
};

export const ICON_NAMES = Object.keys(ICONS);

export function DynamicIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = (name && ICONS[name]) || Code;
  return <Icon className={className} aria-hidden strokeWidth={1.5} />;
}

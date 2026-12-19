export type TabId = "today" | "people" | "log" | "dreams" | "settings";

export interface Tab {
  id: TabId;
  label: string;
  href: string;
}

export const TABS: readonly Tab[] = [
  { id: "today", label: "Today", href: "/" },
  { id: "people", label: "People", href: "/people" },
  { id: "log", label: "Log", href: "/log" },
  { id: "dreams", label: "Dreams", href: "/dreams" },
  { id: "settings", label: "Settings", href: "/settings" },
];

export function isActive(tab: Tab, pathname: string): boolean {
  return tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
}

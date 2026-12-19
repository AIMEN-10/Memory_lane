export type NavId =
  | "home"
  | "people"
  | "log"
  | "reminders"
  | "more"
  | "dreams"
  | "capture"
  | "recorder"
  | "library"
  | "search"
  | "settings";

export interface NavItem {
  id: NavId;
  label: string;
  href: string;
  description: string;
}

const item = (id: NavId, label: string, href: string, description: string): NavItem => ({ id, label, href, description });

const home = item("home", "Home", "/", "Your day at a glance");
const people = item("people", "People", "/people", "Everyone you remember");
const log = item("log", "Log", "/log", "Daily entries and calendar");
const reminders = item("reminders", "Reminders", "/reminders", "Things to follow up on");
const dreams = item("dreams", "Dreams", "/dreams", "Write down a dream");
const capture = item("capture", "Camera", "/capture", "Take a photo or short clip");
const recorder = item("recorder", "Sound recorder", "/recorder", "Record a voice note or a sound");
const library = item("library", "Library", "/capture/library", "Saved photos and clips");
const search = item("search", "Search", "/search", "Find anything you wrote");
const settings = item("settings", "Settings", "/settings", "Theme, passcode, backup");

/** The four places used every day. */
export const PRIMARY: readonly NavItem[] = [home, people, log, reminders];

/** Everything else, grouped. Shown on the More screen and in the desktop sidebar. */
export const MORE_GROUPS: ReadonlyArray<{ title: string; items: readonly NavItem[] }> = [
  { title: "Write", items: [dreams] },
  { title: "Capture and record", items: [capture, recorder, library] },
  { title: "Find and manage", items: [search, settings] },
];

const MORE_ITEMS = MORE_GROUPS.flatMap((g) => g.items);

export const MORE_TAB = item("more", "More", "/more", "Everything else");

/** Phone tab bar: four daily places plus More. */
export const TABS: readonly NavItem[] = [...PRIMARY, MORE_TAB];

const strip = (path: string) => path.replace(/\/$/, "") || "/";

export function isActive(navItem: NavItem, pathname: string): boolean {
  const path = strip(pathname);
  if (navItem.id === "home") return path === "/";
  if (navItem.id === "capture") return path === "/capture"; // the Library is its own entry
  if (navItem.id === "more") {
    return path === "/more" || MORE_ITEMS.some((m) => path === strip(m.href) || path.startsWith(strip(m.href) + "/"));
  }
  return path === strip(navItem.href) || path.startsWith(strip(navItem.href) + "/");
}

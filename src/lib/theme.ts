export type ThemePref = "system" | "light" | "dark";

const KEY = "ml-theme";
const LIGHT = "#FAF8F4";
const DARK = "#171716";

export function getThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

/** Keeps the browser/OS chrome colour in step with the chosen theme. */
function syncThemeColor(pref: ThemePref): void {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    if (pref === "light") meta.content = LIGHT;
    else if (pref === "dark") meta.content = DARK;
    else meta.content = (meta.media ?? "").includes("dark") ? DARK : LIGHT;
  });
}

export function applyTheme(pref: ThemePref): void {
  const root = document.documentElement;
  if (pref === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", pref);
  syncThemeColor(pref);
}

export function setThemePref(pref: ThemePref): void {
  try {
    if (pref === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, pref);
  } catch {
    /* private mode: the choice just won't persist */
  }
  applyTheme(pref);
}

/** Runs before first paint so there is no flash of the wrong theme. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${KEY}');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

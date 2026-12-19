import type { Config } from "tailwindcss";

// Every colour is a CSS variable holding "R G B" channels (see globals.css),
// so light/dark switching happens in one place and opacity modifiers still work.
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  future: { hoverOnlyWhenSupported: true },
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        canvas: token("canvas"), // page background
        surface: token("surface"), // cards, inputs
        sunken: token("sunken"), // quiet fills, pressed states
        ink: token("ink"), // primary text
        muted: token("muted"), // secondary text
        faint: token("faint"), // placeholders, disabled
        accent: {
          DEFAULT: token("accent"), // fills
          text: token("accent-text"), // accent used as text/icons on canvas
          ink: token("accent-ink"), // text on accent fills
          soft: token("accent-soft"), // tinted backgrounds
        },
        warm: token("accent-2"), // the berry end of accent gradients
        tint: {
          rose: token("tint-rose"),
          indigo: token("tint-indigo"),
          teal: token("tint-teal"),
          violet: token("tint-violet"),
          amber: token("tint-amber"),
          sky: token("tint-sky"),
        },
        line: "rgb(var(--line) / var(--line-alpha))", // hairline borders
      },
      borderRadius: {
        control: "16px",
        card: "24px",
      },
      boxShadow: {
        // Tinted, layered shadows; --shadow-k makes them stronger on dark surfaces.
        soft: "0 1px 2px rgb(var(--shadow) / calc(0.06 * var(--shadow-k)))",
        card:
          "0 1px 2px rgb(var(--shadow) / calc(0.05 * var(--shadow-k))), 0 10px 28px -14px rgb(var(--shadow) / calc(0.18 * var(--shadow-k)))",
        lift:
          "0 2px 4px rgb(var(--shadow) / calc(0.06 * var(--shadow-k))), 0 18px 36px -16px rgb(var(--shadow) / calc(0.3 * var(--shadow-k)))",
        glow: "0 8px 22px -8px rgb(var(--accent) / 0.6)",
        hero: "0 22px 44px -18px rgb(79 63 196 / 0.6)",
        bar: "0 -10px 30px -14px rgb(var(--shadow) / calc(0.3 * var(--shadow-k)))",
      },
      backgroundImage: {
        "accent-gradient": "linear-gradient(135deg, rgb(var(--accent)), rgb(var(--accent-2)))",
      },
      borderWidth: {
        hairline: "1px",
      },
      fontFamily: {
        // Titles use the platform's serif for a journal feel. Still no webfont.
        display: ['ui-serif', '"Iowan Old Style"', '"Palatino Linotype"', "Palatino", "Georgia", "Cambria", "serif"],
        // One family, the platform's own: San Francisco on Apple devices,
        // Roboto on Android, Segoe UI on Windows. No webfont, so it works offline.
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      fontSize: {
        caption: ["0.8125rem", { lineHeight: "1.2rem", letterSpacing: "0.005em" }], // 13
        callout: ["0.9375rem", { lineHeight: "1.4rem" }], // 15
        body: ["1.0625rem", { lineHeight: "1.65rem" }], // 17
        headline: ["1.3125rem", { lineHeight: "1.75rem", letterSpacing: "-0.01em" }], // 21
        title: ["2.125rem", { lineHeight: "2.5rem", letterSpacing: "-0.025em" }], // 34
      },
      spacing: {
        tabbar: "6rem",
      },
      transitionDuration: {
        quick: "150ms",
        calm: "200ms",
      },
      transitionTimingFunction: {
        soft: "cubic-bezier(0.25, 0.1, 0.25, 1)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        rise: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "settle-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 180ms cubic-bezier(0.25, 0.1, 0.25, 1) both",
        rise: "rise 480ms cubic-bezier(0.2, 0.7, 0.2, 1) both",
        "settle-in": "settle-in 200ms cubic-bezier(0.25, 0.1, 0.25, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;

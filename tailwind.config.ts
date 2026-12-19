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
        line: "rgb(var(--line) / var(--line-alpha))", // hairline borders
      },
      borderRadius: {
        control: "16px",
        card: "20px",
      },
      borderWidth: {
        hairline: "1px",
      },
      fontFamily: {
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
        title: ["2rem", { lineHeight: "2.375rem", letterSpacing: "-0.022em" }], // 32
      },
      spacing: {
        tabbar: "4.25rem",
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
        "settle-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 180ms cubic-bezier(0.25, 0.1, 0.25, 1) both",
        "settle-in": "settle-in 200ms cubic-bezier(0.25, 0.1, 0.25, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;

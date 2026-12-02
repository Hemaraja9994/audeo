import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1200px" } },
    extend: {
      colors: {
        background: v("background"),
        foreground: v("ink"),
        ink: v("ink"),
        mute: v("mute"),
        border: v("border"),
        input: v("border"),
        card: { DEFAULT: v("card"), foreground: v("ink") },
        // Audiogram palette — Right ear (red), Left ear (blue)
        right: { DEFAULT: v("right"), dark: v("right-dark"), tint: v("right-tint"), ink: v("right-ink") },
        left: { DEFAULT: v("left"), dark: v("left-dark"), tint: v("left-tint"), ink: v("left-ink") },
        header: { DEFAULT: v("header"), ink: v("header-ink"), mute: v("header-mute") },
        // Brand: aubergine + yellow. Never used for ear marks or answer states.
        brand: { DEFAULT: v("brand"), dark: v("brand-dark"), ink: v("brand-ink"), tint: v("brand-tint") },
        gold: { DEFAULT: v("gold"), dark: v("gold-dark"), ink: v("gold-ink"), text: v("gold-text") },
        // Answer states: green = correct, red tint = wrong
        ok: { DEFAULT: v("ok"), solid: v("ok-solid"), tint: v("ok-tint"), ink: v("ok-ink") },
        bad: { DEFAULT: v("bad"), solid: v("bad-solid"), tint: v("bad-tint"), ink: v("bad-ink") },
        focus: v("focus"),
        ring: v("focus"),
        primary: { DEFAULT: v("brand"), foreground: v("brand-ink") },
        secondary: { DEFAULT: v("brand-tint"), foreground: v("brand") },
        muted: { DEFAULT: v("surface"), foreground: v("mute") },
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
        display: ['"Bricolage Grotesque Variable"', '"Inter Variable"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
        // Arcade direction: headings that used the serif now use the same display face.
        serif: ['"Bricolage Grotesque Variable"', '"Lora Variable"', "Georgia", "serif"],
      },
      borderRadius: { xl: "0.875rem", "2xl": "1.25rem" },
    },
  },
  plugins: [animate],
};
export default config;

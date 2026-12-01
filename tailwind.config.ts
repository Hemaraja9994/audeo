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
        ring: v("left-ink"),
        primary: { DEFAULT: v("right"), foreground: "rgb(255 255 255 / <alpha-value>)" },
        secondary: { DEFAULT: v("left-tint"), foreground: v("left-ink") },
        muted: { DEFAULT: v("surface"), foreground: v("mute") },
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
        serif: ['"Lora Variable"', "Lora", "Georgia", "serif"],
      },
      borderRadius: { xl: "0.875rem", "2xl": "1.25rem" },
    },
  },
  plugins: [animate],
};
export default config;

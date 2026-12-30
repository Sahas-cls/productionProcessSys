import { themeColors, themeModes } from "./theme.colors.js";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["DM Sans", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["Space Grotesk", "DM Sans", "system-ui", "sans-serif"],
      },
      // Design tokens. See docs/UI_DESIGN_GUIDELINES.md.
      // The stock scale names are kept, so every screen that uses blue-*,
      // gray-* and so on follows the theme. `blue` is the indigo brand scale.
      ...themeColors,
      boxShadow: {
        card: "0 1px 2px #0f172a0f",
        raised: "0 6px 18px -6px #0f172a33",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "pop-in": {
          from: { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          to: { opacity: "1", transform: "none" },
        },
        "slide-in": {
          from: { transform: "translateX(100%)" },
          to: { transform: "none" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.18s ease-out",
        "pop-in": "pop-in 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-in": "slide-in 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [themeModes],
};

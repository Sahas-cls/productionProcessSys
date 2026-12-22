/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      colors: {
        primary: "#09122C",
        secondary: "#1a2238",
        accent: "#F3F4F6",
        // Colour of the current section, set by data-tone (see index.css)
        tone: {
          DEFAULT: "rgb(var(--tone) / <alpha-value>)",
          soft: "rgb(var(--tone-soft) / <alpha-value>)",
          ink: "rgb(var(--tone-ink) / <alpha-value>)",
          bright: "rgb(var(--tone-bright) / <alpha-value>)",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgb(16 24 40 / 0.05)",
        raised: "0 1px 2px rgb(16 24 40 / 0.04), 0 8px 24px -6px rgb(16 24 40 / 0.12)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "pop-in": {
          from: { opacity: "0", transform: "translateY(12px) scale(0.97)" },
          to: { opacity: "1", transform: "none" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.18s ease-out",
        "pop-in": "pop-in 0.24s cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

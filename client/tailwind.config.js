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
        // Neutrals with a blue tint, so surfaces look fresh next to the accent
        gray: {
          50: "#f4f8ff",
          100: "#e8f0fd",
          200: "#d8e3f5",
          300: "#bccce6",
          400: "#8c9fc0",
          500: "#566889",
          600: "#435474",
          700: "#304060",
          800: "#1d2a48",
          900: "#0f1a36",
          950: "#070e20",
        },
      },
      backgroundImage: {
        sidebar: "linear-gradient(185deg, #0b1540 0%, #14307c 55%, #1d4fc4 100%)",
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

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["DM Sans", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["Space Grotesk", "DM Sans", "system-ui", "sans-serif"],
      },
      // Indigo + lavender theme. The stock scale names are kept, so every
      // screen that uses blue-*, gray-* and so on follows the theme.
      colors: {
        primary: "#201746",
        secondary: "#302269",
        accent: "#f0edff",
        blue: {
          50: "#f4f1ff",
          100: "#ebe5ff",
          200: "#d9cffc",
          300: "#bbabf5",
          400: "#9882ed",
          500: "#7a68ea",
          600: "#6354df",
          700: "#5343c4",
          800: "#43369f",
          900: "#352568",
          950: "#201746",
        },
        gray: {
          50: "#f7f6fc",
          100: "#f0eef8",
          200: "#e6e1f2",
          300: "#d3cce6",
          400: "#a39dbd",
          500: "#716c8e",
          600: "#575274",
          700: "#423c61",
          800: "#2d2850",
          900: "#262344",
          950: "#17122f",
        },
        green: {
          50: "#e9faf4",
          100: "#d3f4e8",
          200: "#aae8d3",
          300: "#74d7bc",
          400: "#3cc4a7",
          500: "#17a690",
          600: "#0f7f6d",
          700: "#0f6759",
          800: "#115249",
          900: "#12443d",
        },
        red: {
          50: "#fff1f2",
          100: "#ffe3e6",
          200: "#fccad0",
          300: "#f5a3ad",
          400: "#ea7583",
          500: "#dc5566",
          600: "#ca3f56",
          700: "#a93046",
          800: "#8a2a3d",
          900: "#6f2636",
        },
      },
      backgroundImage: {
        sidebar: "linear-gradient(162deg, #201749 0%, #302269 56%, #211646 100%)",
        "nav-active": "linear-gradient(105deg, #7163e8a8, #a28df05c)",
        brand: "linear-gradient(110deg, #6354df, #8062e2)",
        tint: "linear-gradient(130deg, #f0edff, #f4eaff)",
      },
      boxShadow: {
        card: "0 7px 30px #3d296c0d",
        raised: "0 11px 34px #3d296c1f",
        brand: "0 7px 19px #6f5de84b",
        "nav-active": "inset 3px 0 #d7c3ff, 0 5px 15px #130b3260",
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

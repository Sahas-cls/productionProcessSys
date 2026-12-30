import colors from "tailwindcss/colors";
import plugin from "tailwindcss/plugin";

// Colours of light and dark mode. Classes such as text-gray-600 and bg-blue-50
// read a CSS variable, so they follow the mode without a dark: variant.
// In dark mode the scales are turned around: 50 is a dark tint, 900 is light.

const blue = {
  50: "#eef2ff",
  100: "#e0e7ff",
  200: "#c7d2fe",
  300: "#a5b4fc",
  400: "#818cf8",
  500: "#5f62f0",
  600: "#4f46e5",
  700: "#4338ca",
  800: "#3730a3",
  900: "#312e81",
  950: "#1e1b4b",
};
const gray = {
  50: "#f8fafc",
  100: "#f1f5f9",
  200: "#e2e8f0",
  300: "#cbd5e1",
  400: "#94a3b8",
  // Darker than the usual slate, so it is readable on the canvas
  500: "#5b6b82",
  600: "#475569",
  700: "#334155",
  800: "#1e293b",
  900: "#0f172a",
  950: "#020617",
};
const green = {
  50: "#ecfdf5",
  100: "#d1fae5",
  200: "#a7f3d0",
  300: "#6ee7b7",
  400: "#34d399",
  500: "#04805b",
  600: "#047857",
  700: "#065f46",
  800: "#064e3b",
  900: "#053b2d",
  950: "#022c22",
};
const red = {
  50: "#fef2f2",
  100: "#fee2e2",
  200: "#fecaca",
  300: "#fca5a5",
  400: "#f87171",
  500: "#dc2626",
  600: "#b91c1c",
  700: "#991b1b",
  800: "#7f1d1d",
  900: "#641515",
  950: "#450a0a",
};
const { amber, cyan, violet } = colors;
const scales = { blue, gray, green, red, amber, cyan, violet };

// name: [light, dark]
const single = {
  surface: ["#ffffff", "#22315e"],
  canvas: ["#f1f4fd", "#1a274f"],
  "glow-indigo": ["#d5dcfe", "#4541b0"],
  "glow-navy": ["#dbe6fe", "#2c4494"],
  "glass-line": ["#ffffff", "#8296d0"],
  // Input borders need 3:1 against the surface, which gray-300 does not reach
  control: ["#8290a5", "#8b9bbd"],
  focus: ["#2563eb", "#7da2ff"],
  link: ["#2563eb", "#93b4ff"],
  // Selected and hovered borders, also around a filled button
  "line-blue": ["#4f46e5", "#8a8dfa"],
  sidebar: ["#172554", "#16224c"],
  "sidebar-hover": ["#253b68", "#2b3c72"],
  // Text and background of each season. See utils/seasons.js
  spring: ["#166534", "#86efac"],
  "spring-tint": ["#dcfce7", "#1d4a45"],
  summer: ["#92400e", "#fcd34d"],
  "summer-tint": ["#fef3c7", "#4d4231"],
  fall: ["#9a3412", "#fdba74"],
  "fall-tint": ["#ffedd5", "#573b37"],
  winter: ["#1e40af", "#a3c4ff"],
  "winter-tint": ["#dbeafe", "#2c4685"],
};

const toRgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const mix = (hex, share) => {
  const base = toRgb(single.surface[1]);
  return toRgb(hex).map((value, i) => Math.round(value * share + base[i] * (1 - share)));
};

const between = (from, to) => {
  const end = toRgb(to);
  return toRgb(from).map((value, i) => Math.round((value + end[i]) / 2));
};

const darkGray = {
  50: "#293a69",
  100: "#304276",
  200: "#3e5188",
  300: "#5166a0",
  400: "#8fa1c4",
  500: "#b4c1d8",
  600: "#c6d0e2",
  700: "#d6deea",
  800: "#e6ebf3",
  900: "#f1f5f9",
  950: "#f8fafc",
};
const getDark = (name, scale) =>
  name === "gray"
    ? Object.fromEntries(Object.entries(darkGray).map(([step, hex]) => [step, toRgb(hex)]))
    : {
        50: mix(scale[600], 0.16),
        100: mix(scale[600], 0.26),
        200: mix(scale[600], 0.42),
        300: mix(scale[600], 0.62),
        400: toRgb(scale[400]),
        // Halfway to the next step, to be readable on the panels
        500: between(scale[400], scale[300]),
        600: toRgb(scale[300]),
        700: between(scale[300], scale[200]),
        800: toRgb(scale[200]),
        900: toRgb(scale[100]),
        950: toRgb(scale[50]),
      };

const light = {};
const dark = {};
for (const [name, scale] of Object.entries(scales)) {
  const turned = getDark(name, scale);
  for (const step of Object.keys(turned)) {
    light[`--${name}-${step}`] = toRgb(scale[step]).join(" ");
    dark[`--${name}-${step}`] = turned[step].join(" ");
  }
}
for (const [name, [lightHex, darkHex]] of Object.entries(single)) {
  light[`--${name}`] = toRgb(lightHex).join(" ");
  dark[`--${name}`] = toRgb(darkHex).join(" ");
}

const get = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const getScales = (getValue) =>
  Object.fromEntries(
    Object.entries(scales).map(([name, scale]) => [
      name,
      Object.fromEntries(
        Object.keys(scale)
          .map((step) => [step, getValue(name, Number(step), scale)])
          .filter(([, value]) => value),
      ),
    ]),
  );

export const themeColors = {
  colors: {
    ...getScales((name, step) => get(`${name}-${step}`)),
    // "Frosted Indigo", the same on every page. `solid` and `end` are the ends
    // of a gradient that is dark enough for white text; `icon` is for the sidebar
    accent: {
      ...Object.fromEntries(
        [50, 100, 200, 400, 700, 800].map((step) => [step, get(`blue-${step}`)]),
      ),
      solid: blue[700],
      end: blue[500],
      icon: blue[200],
    },
    // Glass: the glow behind the page, and the edge of a panel
    glow: { indigo: get("glow-indigo"), navy: get("glow-navy") },
    "glass-line": get("glass-line"),
    surface: get("surface"),
    // White in both modes: behind drawings, and as a veil on dark media
    paper: "#ffffff",
    canvas: get("canvas"),
    control: get("control"),
    focus: get("focus"),
    link: get("link"),
    season: Object.fromEntries(
      ["spring", "summer", "fall", "winter"].flatMap((name) => [
        [name, get(name)],
        [`${name}-tint`, get(`${name}-tint`)],
      ]),
    ),
    sidebar: {
      DEFAULT: get("sidebar"),
      hover: get("sidebar-hover"),
      text: "#dbe4f5",
      muted: "#a9b9dc",
    },
  },
  // Filled buttons, badges and media backgrounds are the same in both modes
  backgroundColor: {
    ...getScales((name, step, scale) => (step >= 400 ? scale[step] : null)),
    white: get("surface"),
  },
  // The light steps are only used on dark media, tooltips and filled buttons
  textColor: getScales((name, step, scale) => (step <= 300 ? scale[step] : null)),
  borderColor: {
    blue: { 600: get("line-blue"), 700: get("line-blue"), 800: get("line-blue") },
  },
  // Drawn folders and filled buttons. Only the palest steps follow the mode
  gradientColorStops: getScales((name, step, scale) =>
    step >= 200 ? scale[step] : null,
  ),
  ringOffsetColor: { DEFAULT: "rgb(var(--surface))" },
};

export const themeModes = plugin(({ addBase }) =>
  addBase({
    ":root": { colorScheme: "light", ...light },
    // Paper stays light
    "@media screen": { ":root.dark": { colorScheme: "dark", ...dark } },
  }),
);

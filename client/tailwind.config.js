/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          // Light-theme palette. "cyan" is kept as a token name only for
          // backwards-compat; the value is now an institutional teal that
          // reads well on white.
          navy: "#0b1733",
          deep: "#0b1733",
          mid: "#1e3a8a",
          cyan: "#0e7490",
          ice: "#e0f2fe",
          gold: "#a07a2a",
          parchment: "#faf7f1",
          ink: "#0b1733",
          paper: "#ffffff",
          stone: "#e8e4d9",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ['"Source Serif 4"', '"Source Serif Pro"', "Georgia", "serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      backgroundImage: {
        "grid-cyan":
          "linear-gradient(rgba(34,211,238,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.08) 1px, transparent 1px)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 8s linear infinite",
      },
    },
  },
  plugins: [],
};

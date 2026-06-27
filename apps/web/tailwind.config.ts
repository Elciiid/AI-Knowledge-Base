import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#EEEEF2",
        paper: "#0E0E12",
        mist: "#18182A",
        line: "#25253A",
        sage: "#5E6AD2",
        steel: "#8886A8",
        surface: "#131320",
        elevated: "#1C1C2E",
        accent: "#5E6AD2",
        violet: "#9B8EF0"
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"]
      },
      boxShadow: {
        soft: "0 24px 80px rgba(0,0,0,0.45)",
        glow: "0 0 60px rgba(94,106,210,0.24)"
      }
    }
  },
  plugins: []
};

export default config;

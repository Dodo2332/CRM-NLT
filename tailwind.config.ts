import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Palette luxury: neutra con accenti scuri
        brand: {
          50: "#f8f7f5",
          100: "#eeece8",
          200: "#dcd8d0",
          300: "#c4beb2",
          400: "#a89f90",
          500: "#928476",
          600: "#7d6f62",
          700: "#685c51",
          800: "#564d44",
          900: "#1a1714",
          950: "#0d0b09",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
};

export default config;

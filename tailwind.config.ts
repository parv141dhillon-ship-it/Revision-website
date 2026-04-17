import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f7f7f8",
          100: "#eeeef1",
          200: "#d9d9e0",
          300: "#b5b5c1",
          400: "#8b8b9c",
          500: "#6b6b7c",
          600: "#4f4f5e",
          700: "#3d3d49",
          800: "#26262e",
          900: "#17171c",
        },
        brand: {
          50: "#eef5ff",
          100: "#d9e8ff",
          200: "#bcd6ff",
          300: "#8ebaff",
          400: "#5a94ff",
          500: "#3470f4",
          600: "#2057d9",
          700: "#1b46ae",
          800: "#1c3c8a",
          900: "#1c356e",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Inter", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(17,17,28,0.04), 0 4px 16px rgba(17,17,28,0.06)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;

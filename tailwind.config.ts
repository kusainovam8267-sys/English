import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        kids: ["var(--font-kids)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#eef6ff", 100: "#d9eaff", 200: "#bcdaff", 300: "#8ec2ff",
          400: "#599fff", 500: "#3478f6", 600: "#1f5beb", 700: "#1a48d1",
          800: "#1c3ca9", 900: "#1d3785",
        },
      },
      boxShadow: {
        pop: "0 4px 0 0 rgba(0,0,0,0.12)",
      },
    },
  },
  plugins: [],
} satisfies Config;

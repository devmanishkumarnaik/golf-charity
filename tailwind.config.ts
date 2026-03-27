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
        forest: {
          DEFAULT: "#1C3D2E",
          50: "#EAF2EE",
          100: "#C4DDD0",
          200: "#9DC7B1",
          300: "#76B292",
          400: "#4F9D73",
          500: "#3A7A59",
          600: "#2E6347",
          700: "#1C3D2E",
          800: "#142D22",
          900: "#0C1E17",
        },
        gold: {
          DEFAULT: "#B8963E",
          50: "#FAF4E6",
          100: "#F0E0B5",
          200: "#E5CC84",
          300: "#DBB853",
          400: "#CFA423",
          500: "#B8963E",
          600: "#9A7E33",
          700: "#7C6628",
          800: "#5E4D1E",
          900: "#3F3314",
        },
        cream: "#F8F5F0",
        charcoal: "#1A1A1A",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        serif: ["Playfair Display", "serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.4s ease-out",
        "count-up": "countUp 2s ease-out",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        countUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      backgroundImage: {
        "hero-pattern":
          "linear-gradient(135deg, #1C3D2E 0%, #0C1E17 50%, #142D22 100%)",
        "gold-gradient":
          "linear-gradient(135deg, #B8963E 0%, #CFA423 50%, #9A7E33 100%)",
      },
      boxShadow: {
        glow: "0 0 20px rgba(184, 150, 62, 0.3)",
        card: "0 4px 24px rgba(0,0,0,0.08)",
        "card-hover": "0 8px 40px rgba(0,0,0,0.15)",
      },
    },
  },
  plugins: [],
};

export default config;

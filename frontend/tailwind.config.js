/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
      },
      keyframes: {
        "fade-slide": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(.92)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "dash-spin": {
          to: { transform: "rotate(360deg)" },
        },
        "badge-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.55" },
        },
        "marching-ants": {
          to: { strokeDashoffset: "-140" },   // 10 × (8 + 6) — a whole number of dash periods
        },
      },
      animation: {
        "fade-slide": "fade-slide .25s ease-out",
        "pop-in": "pop-in .2s ease-out",
        "dash-spin":   "dash-spin 3s linear infinite",
        "badge-pulse": "badge-pulse 2s ease-in-out infinite",
        "marching-ants": "marching-ants 2s linear infinite",
      },
    },
  },
  plugins: [],
};
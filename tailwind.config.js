/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // only black, white and one mid-gray
        mono: {
          50: "#ffffff",
          100: "#fafafa",
          200: "#e5e5e5",
          300: "#d4d4d4",
          400: "#a3a3a3",
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
          black: "#000000",
          "off-white": "#f8f8f8",
        },
      },
      fontFamily: {
        // classic brutalist sans
        sans: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
        "jersey-10": "var(--font-jersey-10)",
      },
      keyframes: {
        slider: {
          "0%, 25%, 100%": { left: "0%" },
          "30%, 55%": { left: "-100%" },
          "60%, 85%": { left: "-200%" },
        },
      },
      animation: {
        slider: "slider 26s infinite",
      },
    },
  },
  plugins: [],
};

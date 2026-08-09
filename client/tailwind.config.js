/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eff9f1",
          100: "#d7f0dd",
          200: "#b0e0bb",
          300: "#7fca92",
          400: "#4fae6a",
          500: "#2f9450",
          600: "#22773f",
          700: "#1c5e34",
          800: "#194b2c",
          900: "#153f26",
        },
        accent: {
          500: "#f5a524",
          600: "#d4890f",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

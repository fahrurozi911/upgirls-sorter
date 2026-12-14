/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#EC36B4", dark: "#D4269E", soft: "#FFF5FB" },
        mint: { DEFAULT: "#6CE5D1", ink: "#0F5247" },
      },
    },
  },
  plugins: [],
};

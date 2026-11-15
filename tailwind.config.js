/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        arctic: "#F4F6F9",
        graphite: "#2C3038",
        "graphite-soft": "#E4E8EE",
        arcade: "#FF5E1A",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      boxShadow: {
        neu: "8px 8px 16px #D1D9E6, -8px -8px 16px #FFFFFF",
        "neu-sm": "4px 4px 10px #D1D9E6, -4px -4px 10px #FFFFFF",
        "neu-inset": "inset 4px 4px 8px #D1D9E6, inset -4px -4px 8px #FFFFFF",
      },
    },
  },
  plugins: [],
};
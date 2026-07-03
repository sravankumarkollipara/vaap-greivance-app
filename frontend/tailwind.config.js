/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#1B2255",
          navyDark: "#11163A",
          orange: "#FF5A36",
          orangeDark: "#E63E1C",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(27,34,85,0.08), 0 1px 2px -1px rgba(27,34,85,0.08)",
      },
    },
  },
  plugins: [],
};

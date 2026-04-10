export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f7f1",
          100: "#dce6d3",
          200: "#bfd0b2",
          300: "#9ab07e",
          400: "#7e985f",
          500: "#5b7541",
          600: "#465a33",
          700: "#324025",
          800: "#222d19",
          900: "#11170d"
        },
        ink: "#18212f",
        sand: "#f7f3eb",
        coral: "#d6674f",
        sun: "#d6a84f"
      },
      fontFamily: {
        sans: ["'Segoe UI'", "Tahoma", "Geneva", "Verdana", "sans-serif"],
        display: ["'Trebuchet MS'", "'Segoe UI'", "sans-serif"]
      },
      boxShadow: {
        panel: "0 16px 40px rgba(24, 33, 47, 0.12)"
      }
    }
  },
  plugins: []
};

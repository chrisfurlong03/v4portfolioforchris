module.exports = {
  content: [
    "./pages/**/*.js",
    "./components/**/*.js",
    // The editor only runs in `npm run dev`; keep its styles off the live site.
    ...(process.env.NODE_ENV === "production" ? [] : ["./editor/**/*.js"]),
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["Calistoga", "cursive"],
        serif: ["Trocchi", "serif"],
        sans: ["system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

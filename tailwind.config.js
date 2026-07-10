/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        board: "#1E2530",       // dark board background
        paper: "#FFFDF7",       // notice card paper
        paperEdge: "#EDE7D8",
        ink: "#20242C",         // heading text
        urgent: "#C0392B",      // urgent red
        urgentDark: "#8E2A20",
        pin: "#B0392B",
        exam: "#4C51BF",
        event: "#0E7C7B",
        general: "#5A6270",
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "'Times New Roman'", "serif"],
        body: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.08), 0 8px 20px -8px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [],
};

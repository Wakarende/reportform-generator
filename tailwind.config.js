/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        beige: {
          100: "#F8F4F0",
          500: "#98908B",
        },
        grey: {
          100: "#F2F2F2",
          300: "#B3B3B3",
          500: "#696868",
          900: "#201F24",
        },
        green: "#277C78",
        lightgreen: "#BBF7D0",
        yellow: "#F2CDAC",
        cyan: "#82C9D7",
        navy: "#626070",
        red: "C94736",
        purple: "826CB0",
        red: "#C94736",
        redder: "#FF0000",
        blue: "#3F82B2",
      },
    },
  },
  screens: {
    sm: { max: "395px" },
    md: { min: "400px", max: "640px" },
    lg: { min: "641px", max: "1023px" },
    xl: { min: "1024px" },
  },
  plugins: [require("tailwindcss-animate")],
};

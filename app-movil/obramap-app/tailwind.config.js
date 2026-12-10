/** ObraMap · Tokens de diseño de la app (mismos que el portal y el administrador web). */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#002955", 700: "#00376f" },
        blue: { DEFAULT: "#01559a", 50: "#eaf2fa", 100: "#d3e4f4" },
        green: { DEFAULT: "#07b231", 600: "#069a2a", 50: "#e8f8ec", 100: "#c9efd3" },
        ink: "#0f1e33",
        muted: "#5b6b80",
        line: "#e3e9f0",
        surface: "#f4f7fb",
        amber: { DEFAULT: "#f5b301", 50: "#fff6dc", 800: "#8a6400" },
        danger: { DEFAULT: "#d93a3a", 50: "#fdecec" },
      },
      fontFamily: {
        // En React Native cada peso es una familia distinta (se cargan en app/_layout.tsx).
        display: ["Poppins_700Bold"],
        "display-semi": ["Poppins_600SemiBold"],
        "display-x": ["Poppins_800ExtraBold"],
        sans: ["Inter_400Regular"],
        medium: ["Inter_500Medium"],
        semibold: ["Inter_600SemiBold"],
        bold: ["Inter_700Bold"],
      },
      borderRadius: { card: "16px", field: "12px" },
    },
  },
  plugins: [],
};

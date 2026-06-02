import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#06080f",
        foreground: "#f4f7ff",
        card: "#0f1425",
        primary: {
          DEFAULT: "#D4AF37",
          silver: "#C0C0C0",
          bronze: "#CD7F32"
        }
      },
      boxShadow: {
        glow: "0 0 30px rgba(212, 175, 55, 0.35)"
      },
      backgroundImage: {
        "metal-grid":
          "radial-gradient(circle at 10% 20%, rgba(255,255,255,0.06), transparent 50%), radial-gradient(circle at 90% 80%, rgba(255,255,255,0.04), transparent 50%)"
      }
    }
  },
  plugins: []
};

export default config;

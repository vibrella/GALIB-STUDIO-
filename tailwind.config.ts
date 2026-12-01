import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#080B16",
        panel: "#101626",
        panel2: "#161E33",
        violet2: "#A78BFA",
        sky2: "#70D8F5",
        paper: "#F7F8FF",
        muted2: "#929BB0",
      },
      fontFamily: {
        display: ["var(--font-display)", "Space Grotesk", "sans-serif"],
        body: ["var(--font-body)", "DM Sans", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(167,139,250,0.35)",
        card: "0 10px 40px rgba(0,0,0,0.45)",
      },
    },
  },
  plugins: [],
};
export default config;

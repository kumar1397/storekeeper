import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#667085",
        brand: "#3157D5",
        canvas: "#F5F7FB"
      },
      boxShadow: {
        panel: "0 8px 30px rgba(18, 32, 66, .05)"
      }
    }
  },
  plugins: []
};

export default config;
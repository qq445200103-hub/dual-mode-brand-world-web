import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        tea: {
          950: "#102F28",
          900: "#173F35",
          800: "#245C4F",
          500: "#6D9276",
          300: "#A8BEA1",
          100: "#E7EEE4",
          50: "#F4F7F1",
        },
        rice: "#F7F4EC",
        gold: "#C59A52",
        ink: "#1D2925",
      },
      fontFamily: {
        sans: ["Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", "sans-serif"],
        display: ["STKaiti", "KaiTi", "FangSong", "serif"],
      },
      boxShadow: {
        card: "0 18px 50px rgba(34, 65, 53, 0.07)",
        float: "0 24px 64px rgba(10, 46, 36, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;

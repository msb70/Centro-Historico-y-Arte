import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#F5F1E8",
          soft: "#EFE9DC",
          deep: "#E7DfCE",
        },
        ink: {
          DEFAULT: "#1A1712",
          soft: "#4C463C",
          faint: "#8A8272",
        },
        accent: {
          DEFAULT: "#BF4213",
          deep: "#7C2E10",
          wash: "#F3DED2",
        },
        line: "#D9D1BE",
        night: "#12100C",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      maxWidth: {
        site: "88rem",
      },
      letterSpacing: {
        label: "0.14em",
      },
    },
  },
  plugins: [],
};
export default config;

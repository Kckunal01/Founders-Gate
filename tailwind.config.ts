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
        space: "#050607",
        charcoal: "#101214",
        warmwhite: "#F1EEE7",
        mutedgrey: "#96999B",
        burnt: "#E85B19",
        teal: "#397F83",
        bluegrey: "#263D49",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      letterSpacing: {
        editorial: "0.18em",
        label: "0.22em",
        wordmark: "0.32em",
      },
    },
  },
  plugins: [],
};

export default config;

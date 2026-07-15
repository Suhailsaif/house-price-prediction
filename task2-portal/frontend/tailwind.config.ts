import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50:"#f0f7ff",100:"#dbeeff",500:"#2f6fed",600:"#2557c7",700:"#1e46a3" },
      },
    },
  },
  plugins: [],
} satisfies Config;

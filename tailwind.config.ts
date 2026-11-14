import type { Config } from "tailwindcss";
import tokens from "./tokens.json";

const { gray, emerald, goldenrod, ocean, red } = tokens.primitives.color;

/* tokens.json is the source of truth; nothing here is retyped except the font stacks. */
export default {
  theme: {
    extend: {
      colors: { gray, emerald, goldenrod, ocean, red },
      fontFamily: {
        sans: ["Inter", "Helvetica Neue", "Arial", "sans-serif"],
        text: ["Luxi Sans", "Helvetica Neue", "Arial", "sans-serif"],
        mono: ["Go Mono", "IBM Plex Mono", "monospace"],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1.4" }],
        sm: ["0.875rem", { lineHeight: "1.4" }],
        base: ["1rem", { lineHeight: "1.4" }],
        lg: ["1.125rem", { lineHeight: "1.4" }],
        xl: ["1.25rem", { lineHeight: "1.25" }],
        "2xl": ["1.5rem", { lineHeight: "1.25" }],
        "4xl": ["2.25rem", { lineHeight: "1.1" }],
        "6xl": ["3.75rem", { lineHeight: "1.1" }],
      },
      letterSpacing: { tight: "-0.025em", wide: "0.05em" },
      maxWidth: { doc: "47.5rem" },
    },
  },
} satisfies Config;

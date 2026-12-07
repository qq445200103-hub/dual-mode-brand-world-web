import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

const config = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      ".next/**",
      ".next-stale-*/**",
      ".open-next/**",
      "dist/**",
      "node_modules/**",
      "out/**",
      "outputs/**",
      "work/**",
      "next-env.d.ts",
    ],
  },
];

export default config;

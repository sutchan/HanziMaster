// eslint.config.js v5.3.6
import nextPlugin from "@next/eslint-plugin-next";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import { MANAGED_DIR_GLOBS } from "./scripts/temp-paths.mjs";

/** @type {import("eslint").Linter.FlatConfig[]} */
export default [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "**/node_modules/**",
      // 受管临时目录（tmp/ cache/ log/ reports/）统一来自 scripts/temp-paths.mjs；
      // coverage/ 与 .tmp/ 为历史遗留目录，保留兼容忽略
      ...MANAGED_DIR_GLOBS,
      "coverage/**",
      ".tmp/**",
    ],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    plugins: {
      "@next/next": nextPlugin,
      "@typescript-eslint": tsPlugin,
    },
    languageOptions: {
      parser: await import("@typescript-eslint/parser").then(m => m.default),
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
      "@typescript-eslint/no-unused-vars": ["error", { varsIgnorePattern: "^_" }],
    },
  },
];

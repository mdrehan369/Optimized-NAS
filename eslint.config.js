import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";
import importPlugin from "eslint-plugin-import";

export default defineConfig([
  {
    ignores: ["dist/**", "node_modules/**", "coverage/**", "test/**"],
  },

  ...tseslint.configs.recommended,

  {
    files: ["src/**/*.{ts,mts,cts}"],
    plugins: {
      js,
      import: importPlugin,
    },
    extends: ["js/recommended"],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      "import/extensions": [
        "error",
        // "ignorePackages",
        {
          js: "always",
        },
      ],
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "no-undef": "off",
      "no-unused-vars": "off",
      "@typescript-eslint/no-empty-object-type": "off",
    },
  },
]);

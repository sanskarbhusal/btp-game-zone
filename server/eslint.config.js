import eslintPluginPrettier from "eslint-plugin-prettier";

/** @type {import('eslint').FlatConfig[]} */
export default [
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: "module",
    },
    plugins: {
      prettier: eslintPluginPrettier,
    },
    rules: {
      "no-useless-catch": 0,
      "no-console": "warn",
      eqeqeq: "error",
      "object-curly-spacing": ["error", "always"],
      "arrow-spacing": ["error", { before: true, after: true }],
    },
  },
];

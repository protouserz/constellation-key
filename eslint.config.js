// Run with "npm run lint". Rules that catch mistakes, not style.
const browser = ["window", "document", "localStorage", "location", "requestAnimationFrame", "setTimeout", "setInterval", "clearInterval", "KeyboardEvent", "structuredClone", "console", "URL"];

export default [
  {
    files: ["js/**/*.js"],
    languageOptions: { globals: Object.fromEntries(browser.map((name) => [name, "readonly"])) },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      "no-undef": "error",
      "no-unused-vars": ["error", { varsIgnorePattern: "^_$" }],
      "no-const-assign": "error",
      "no-redeclare": "error",
      "no-dupe-keys": "error",
      "no-dupe-else-if": "error",
      "no-duplicate-case": "error",
      "no-unreachable": "error",
      "no-self-assign": "error",
      "no-fallthrough": "error",
      "no-unsafe-negation": "error",
      "no-constant-condition": "error",
      "use-isnan": "error",
      "valid-typeof": "error",
      "prefer-const": "error",
      "no-var": "error",
      eqeqeq: "error",
    },
  },
];

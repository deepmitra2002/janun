import next from "eslint-config-next/core-web-vitals";
const config = [
  {
    ignores: [
      "public/**",
      "vendor/**",
      "backend/**",
      ".sites-runtime/**",
      ".vinext/**",
      ".wrangler/**",
      "cloudflare-env.d.ts",
    ],
  },
  ...next,
  {
    files: ["src/components/**", "src/lib/**", "src/app/**"],
    ignores: ["**/reality*", "**/reality/**"],
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/error-boundaries": "warn",
      "react-hooks/immutability": "warn",
      "@next/next/no-html-link-for-pages": "warn",
    },
  },
];
export default config;

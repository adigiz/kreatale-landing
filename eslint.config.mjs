import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Next 16 ships flat configs; `next lint` is gone, so `npm run lint` runs ESLint directly.
const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  { ignores: [".next/**", "node_modules/**", "out/**", "build/**", "next-env.d.ts", "docs/**", "apps/**", "drafts/**"] },
];

export default eslintConfig;

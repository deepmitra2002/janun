import tsParser from '@typescript-eslint/parser';
export default [
 {ignores:['node_modules/**','dist/**','.next/**','.vinext/**','.wrangler/**','.sites-runtime/**','public/**','backend/**','drizzle/**','lib/**']},
 {files:['src/**/*.{ts,tsx}','tests/**/*.{ts,tsx}','db/**/*.ts'],languageOptions:{parser:tsParser,parserOptions:{ecmaVersion:'latest',sourceType:'module',ecmaFeatures:{jsx:true}}},rules:{'no-debugger':'error','no-constant-condition':'error','no-unreachable':'error','constructor-super':'error','valid-typeof':'error'}},
 {files:['scripts/**/*.mjs','worker/**/*.mjs'],languageOptions:{ecmaVersion:'latest',sourceType:'module'},rules:{'no-debugger':'error','no-unreachable':'error','valid-typeof':'error'}}
];

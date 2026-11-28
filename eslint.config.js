import js from '@eslint/js';
import ts from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
export default [
  { ignores: ['dist/**', '.astro/**', 'node_modules/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...astro.configs.recommended,
  {files:['**/*.{js,mjs,ts,astro}'],languageOptions:{globals:{console:'readonly',process:'readonly',Buffer:'readonly',document:'readonly',window:'readonly',navigator:'readonly',localStorage:'readonly',location:'readonly',history:'readonly',URL:'readonly',HTMLElement:'readonly',HTMLButtonElement:'readonly',HTMLInputElement:'readonly',HTMLDetailsElement:'readonly',requestAnimationFrame:'readonly',Event:'readonly'}}},
];

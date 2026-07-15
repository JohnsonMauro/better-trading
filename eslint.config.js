import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import importX from 'eslint-plugin-import-x';
import globals from 'globals';

/**
 * DDD dependency-direction guard.
 * Each zone forbids a layer from importing "upward" toward composition roots.
 *   domain          -> imports nothing but domain
 *   application     -> domain (+ application)
 *   infrastructure  -> domain + application (+ infrastructure)
 *   ui / background / content-script -> anything (composition roots)
 */
const layerZones = [
  {
    target: './src/domain',
    from: ['./src/application', './src/infrastructure', './src/ui', './src/background', './src/content-script'],
    message: 'domain must not import from outer layers (keep it pure).',
  },
  {
    target: './src/application',
    from: ['./src/infrastructure', './src/ui', './src/background', './src/content-script'],
    message: 'application may only depend on domain.',
  },
  {
    target: './src/infrastructure',
    from: ['./src/ui', './src/background', './src/content-script'],
    message: 'infrastructure may only depend on domain and application.',
  },
];

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'coverage/**',
      'node_modules/**',
      'eslint.config.js',
      'prettier.config.mjs',
      'vitest.config.ts',
      // build-time generated sources
      'src/**/*.generated.ts',
      // legacy Ember app — reference for the port, removed at cutover (roadmap Fase 5)
      'app/**',
    ],
  },
  {
    files: ['src/**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {...globals.browser, ...globals.webextensions},
    },
    plugins: {'import-x': importX},
    settings: {
      'import-x/resolver': {typescript: {project: './tsconfig.json'}},
    },
    rules: {
      'import-x/no-restricted-paths': ['error', {zones: layerZones}],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', {argsIgnorePattern: '^_'}],
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: {globals: {...globals.node}},
  }
);

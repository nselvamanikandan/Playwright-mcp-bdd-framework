/**
 * .eslintrc.js
 * ESLint configuration enforcing clean, consistent JavaScript.
 */
module.exports = {
  root: true,
  env: {
    node: true,
    es2022: true,
  },
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'script',
  },
  extends: ['eslint:recommended'],
  plugins: ['cucumber'],
  rules: {
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'no-console': 'off',
    'prefer-const': 'error',
    eqeqeq: ['error', 'always'],
    semi: ['error', 'always'],
    quotes: ['error', 'single', { avoidEscape: true }],
    'no-var': 'error',
  },
  ignorePatterns: ['node_modules/', 'reports/', 'screenshots/', 'videos/'],
};

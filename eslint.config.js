import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),

  // ✅ FRONTEND (React)
  {
    files: ['**/*.{js,jsx}'],
    ignores: ['server.js'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': 'off',          // ✅ Stops unused variable errors
      'react-hooks/exhaustive-deps': 'off', // ✅ Stops hook dependency warnings
    },
  },

  // ✅ BACKEND (Node.js)
  {
    files: ['server.js', '**/*.cjs'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.node,
      sourceType: 'commonjs',
    },
    rules: {
      'no-unused-vars': 'off',          // ✅ Stops unused variable errors in backend too
    },
  },
])

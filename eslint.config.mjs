import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

// Standard code mistakes only. Zynt's own rules live in tools/inspector.
export default tseslint.config(
  { ignores: ['**/node_modules/**', '**/dist/**', '**/.expo/**', '**/*.cjs', '**/*.mjs', '**/generated.ts'] },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
);

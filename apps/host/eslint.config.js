import { createEslintConfig } from '@repo/mf-config/eslint.config';

export default createEslintConfig(
  {
    files: ['src/federation.d.ts'],
    rules: { '@typescript-eslint/consistent-type-imports': 'off' },
  },
  {
    files: ['src/vite-env.d.ts'],
    rules: { '@typescript-eslint/triple-slash-reference': 'off' },
  }
);

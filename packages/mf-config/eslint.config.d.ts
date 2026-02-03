import type { Linter } from 'eslint';

export function createEslintConfig(
  ...overrides: Array<Linter.Config | Linter.Config[] | false | null | undefined>
): Linter.Config[];

import type { Role } from '#src/shared/graph-format/GraphTypes.ts';

export const TEST_FOLDERS: string[] = ['test', 'tests', '__tests__', 'e2e', 'spec'];

export const TEST_NAME = /\.(?:test|spec)\./u;

export const ROLE_RULES: Array<{ role: Role; pattern: RegExp }> = [
  { role: 'style', pattern: /\.(?:css|scss|sass|less|styl)$/u },
  {
    role: 'content',
    pattern: /\.(?:md|mdx|json|ya?ml|txt|svg|png|jpe?g|webp)$/u,
  },
  { role: 'content', pattern: /(?:^|\/)locales?\//u },
  {
    role: 'entry',
    pattern: /(?:^|\/)(?:page|layout|route|loading|error|not-found|template|default)\.[jt]sx?$/u,
  },
  {
    role: 'entry',
    pattern: /(?:^|\/)(?:middleware|instrumentation)\.[jt]sx?$/u,
  },
  { role: 'entry', pattern: /(?:^|\/)(?:routes|pages)\//u },
  { role: 'entry', pattern: /(?:^|\/)(?:main|index|server|app)\.[jt]sx?$/iu },
  { role: 'types', pattern: /Types\.[jt]s$/u },
  { role: 'types', pattern: /\.d\.ts$/u },
  { role: 'types', pattern: /(?:^|\/)types\//u },
  { role: 'config', pattern: /Config\.[jt]s$/u },
  { role: 'config', pattern: /\.config\.[cm]?[jt]s$/u },
  { role: 'config', pattern: /(?:^|\/)configs?\//u },
  { role: 'hook', pattern: /(?:^|\/)use[A-Z]\w*\.[jt]sx?$/u },
  { role: 'component', pattern: /\.(?:tsx|jsx|vue|svelte|astro)$/u },
];

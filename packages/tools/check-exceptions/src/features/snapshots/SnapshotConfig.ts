const COMMENT_OPENER = '(//|/\\*)[[:space:]]*';

const DIRECTIVES = [
  '(oxlint|eslint|stylelint)-disable(-next-line|-line)?([[:space:]]+[-@/.,_[:alnum:]]+)*',
  '@ts-(expect-error|ignore|nocheck)',
  'jscpd:ignore-start',
  'gitleaks:allow',
];

export const DIRECTIVE_PATTERN = `${COMMENT_OPENER}(${DIRECTIVES.join('|')})`;

export const CODE_FILES = [
  '*.ts',
  '*.tsx',
  '*.mts',
  '*.cts',
  '*.js',
  '*.jsx',
  '*.mjs',
  '*.cjs',
  '*.css',
  '*.vue',
];

export const DEFAULT_BRANCHES = ['origin/HEAD', 'origin/main', 'origin/master', 'main', 'master'];

const COMMENT_OPENER = '(//|/\\*)[[:space:]]*';

const LINT_DISABLE = '(oxlint|eslint|stylelint)-disable(-next-line|-line)?';

const DISABLED_RULES = '([[:space:]]+[-@/.,_[:alnum:]]+)*';

const LINT_DIRECTIVE = `${LINT_DISABLE}${DISABLED_RULES}`;

const TS_DIRECTIVE = '@ts-(expect-error|ignore|nocheck)';

const OTHER_TOOLS = 'jscpd:ignore-start|gitleaks:allow';

const DIRECTIVES = `${LINT_DIRECTIVE}|${TS_DIRECTIVE}|${OTHER_TOOLS}`;

export const DIRECTIVE_PATTERN = `${COMMENT_OPENER}(${DIRECTIVES})`;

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

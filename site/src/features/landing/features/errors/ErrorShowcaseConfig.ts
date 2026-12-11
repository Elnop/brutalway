import checkerErrors from '@/features/landing/features/errors/checkerErrors.json';
import type { Failure } from '@/features/landing/features/errors/ErrorShowcaseTypes.ts';

export const FAILURES: Failure[] = checkerErrors;

export const CHECK_RUNS = [
  'Prettier',
  'tsc',
  'Oxlint',
  'dependency-cruiser',
  'check-tree',
  'jscpd',
  'check-doc-*',
  'check-repo',
  'knip',
  'check-secrets',
  'check-exceptions',
  'stylelint and i18next-cli on the front ends',
];

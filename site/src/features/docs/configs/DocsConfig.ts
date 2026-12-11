import type { DocSource, RoadmapStatus } from '@/features/docs/DocsTypes.ts';
import {
  DOCS_ROUTE,
  PACKAGES_ROUTE,
  TEMPLATES_ROUTE,
} from '@/shared/features/links/LinksConfig.ts';

export const DOCS_BRANCH = 'main';

export const LEAST_PREFERRED_ROUTE = DOCS_ROUTE;

export const README_FILE = 'README.md';

const TEMPLATE_DOC_ORDER = [
  'README.md',
  'docs/guides/start-',
  'docs/guides/',
  'docs/reference/',
  'docs/concepts/',
];

const TEMPLATE_MOVED_DOCS = {
  'docs/architecture.md': 'docs/concepts/architecture.md',
  'docs/verifications.md': 'docs/reference/verifications.md',
};

const UNSCOPED_PACKAGES = ['create-brutal', 'brutal-graph'];

const PUBLISHED_PACKAGES = [
  'configs/oxlint-config-typescript',
  'configs/oxlint-config-react',
  'configs/oxlint-config-tailwind',
  'configs/oxlint-config-react-hook-form',
  'configs/oxlint-config-i18next',
  'configs/oxlint-config-shadcn',
  'configs/oxlint-config-tanstack-query',
  'configs/oxlint-config-zustand',
  'configs/oxlint-config-vitest',
  'configs/oxlint-config-react-vite',
  'configs/oxlint-config-next',
  'configs/oxlint-config-react-native',
  'configs/oxlint-config-fastify',
  'configs/oxlint-config-node',
  'configs/oxlint-config-node-test',
  'configs/oxlint-config-testing',
  'configs/stylelint-config',
  'configs/dependency-cruiser-config',
  'configs/tsconfig',
  'configs/prettier-config',
  'plugins/eslint-plugin-file-named-after-export',
  'plugins/eslint-plugin-store-layout',
  'tools/check',
  'tools/check-tree',
  'tools/check-exceptions',
  'tools/check-secrets',
  'tools/check-repo',
  'tools/check-doc-length',
  'tools/check-doc-sources',
  'tools/check-doc-links',
  'tools/playwright-fixtures',
  'tools/agent-hook',
  'tools/create-brutal',
  'tools/brutal-graph',
  'utils/lint-utils',
];

function packageSource(folder: string): DocSource {
  const key = folder.slice(folder.indexOf('/') + 1);
  const name = UNSCOPED_PACKAGES.includes(key) ? key : `@brutalway/${key}`;
  return {
    key,
    label: name,
    npmPackage: name,
    route: PACKAGES_ROUTE,
    repo: 'Elnop/brutalway',
    directory: `packages/${folder}`,
    files: ['README.md'],
    changelog: 'CHANGELOG.md',
  };
}

export const PACKAGES_INDEX: DocSource = {
  key: 'packages',
  label: 'packages',
  route: PACKAGES_ROUTE,
  repo: 'Elnop/brutalway',
  directory: 'packages',
  files: ['README.md'],
};

export const DOC_SOURCES: DocSource[] = [
  {
    key: 'brutalway',
    label: 'brutalway',
    route: DOCS_ROUTE,
    repo: 'Elnop/brutalway',
    directory: '',
    files: ['README.md', 'packages/tools/create-brutal/README.md', 'CONTRIBUTING.md'],
    order: [
      'README.md',
      'docs/getting-started.md',
      'docs/guides/',
      'docs/reference/',
      'packages/tools/create-brutal/README.md',
      'docs/concepts/',
      'CONTRIBUTING.md',
      'roadmap',
    ],
    folder: 'docs',
    moved: {
      'docs/intent.md': 'docs/concepts/intent.md',
      'docs/inspirations.md': 'docs/concepts/inspirations.md',
      'docs/roadmap.md': 'roadmap',
    },
    roadmap: 'roadmap',
  },
  {
    key: 'all',
    label: 'templates',
    route: TEMPLATES_ROUTE,
    repo: 'Elnop/brutalway',
    directory: 'templates',
    files: ['README.md'],
  },
  {
    key: 'vite',
    label: 'template-vite',
    route: TEMPLATES_ROUTE,
    repo: 'Elnop/brutalway',
    directory: 'templates/vite',
    files: ['README.md'],
    folder: 'docs',
    changelog: 'CHANGELOG.md',
    order: TEMPLATE_DOC_ORDER,
    moved: TEMPLATE_MOVED_DOCS,
  },
  {
    key: 'next',
    label: 'template-next',
    route: TEMPLATES_ROUTE,
    repo: 'Elnop/brutalway',
    directory: 'templates/next',
    files: ['README.md'],
    folder: 'docs',
    changelog: 'CHANGELOG.md',
    order: TEMPLATE_DOC_ORDER,
    moved: TEMPLATE_MOVED_DOCS,
  },
  {
    key: 'react-native',
    label: 'template-react-native',
    route: TEMPLATES_ROUTE,
    repo: 'Elnop/brutalway',
    directory: 'templates/react-native',
    files: ['README.md'],
    folder: 'docs',
    changelog: 'CHANGELOG.md',
    order: TEMPLATE_DOC_ORDER,
    moved: TEMPLATE_MOVED_DOCS,
  },
  {
    key: 'fastify',
    label: 'template-fastify',
    route: TEMPLATES_ROUTE,
    repo: 'Elnop/brutalway',
    directory: 'templates/fastify',
    files: ['README.md'],
    folder: 'docs',
    changelog: 'CHANGELOG.md',
    order: TEMPLATE_DOC_ORDER,
    moved: TEMPLATE_MOVED_DOCS,
  },
  {
    key: 'package',
    label: 'template-package',
    route: TEMPLATES_ROUTE,
    repo: 'Elnop/brutalway',
    directory: 'templates/package',
    files: ['README.md'],
    folder: 'docs',
    changelog: 'CHANGELOG.md',
    order: TEMPLATE_DOC_ORDER,
    moved: TEMPLATE_MOVED_DOCS,
  },
  PACKAGES_INDEX,
  ...PUBLISHED_PACKAGES.map((folder) => packageSource(folder)),
];

export const OPEN_STATUSES: RoadmapStatus[] = ['triage', 'in progress', 'todo'];

export const REJECTED_LABELS = new Set(['duplicate', 'invalid', 'wontfix']);

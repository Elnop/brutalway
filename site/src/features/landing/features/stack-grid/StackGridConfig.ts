import { TEMPLATES_ROUTE } from '@/shared/features/links/LinksConfig.ts';

const FRONT_END_OPTIONS = [
  'Tailwind',
  'shadcn/ui',
  'TanStack Query',
  'react-hook-form',
  'PostHog',
  'dark theme',
  'pnpm',
  '--level',
];

export const STACKS = [
  {
    name: 'template-vite',
    tools: 'Vite, React, zustand, Vitest, Playwright',
    ships: ['i18next', 'Vitest browser component tests', 'axe-core in the e2e tests'],
    options: FRONT_END_OPTIONS,
    tone: 'yellow',
    url: `${TEMPLATES_ROUTE}/vite/README/`,
  },
  {
    name: 'template-fastify',
    tools: 'Fastify, Zod, node:sqlite, node:test, Swagger UI',
    ships: ['node:test unit and integration tests'],
    options: ['Swagger UI', 'SQLite database', 'pnpm', '--level'],
    tone: 'pink',
    url: `${TEMPLATES_ROUTE}/fastify/README/`,
  },
  {
    name: 'template-package',
    tools: 'npm package with a bin, tsdown, node:test, changesets',
    ships: ['node:test unit and integration tests'],
    options: ['bin', 'changesets release', 'pnpm', '--level'],
    tone: 'blue',
    url: `${TEMPLATES_ROUTE}/package/README/`,
  },
  {
    name: 'template-next',
    tools: 'Next.js App Router, React, zustand, Vitest, Playwright',
    ships: ['i18next', 'Vitest browser component tests', 'axe-core in the e2e tests'],
    options: FRONT_END_OPTIONS,
    tone: 'ink',
    url: `${TEMPLATES_ROUTE}/next/README/`,
  },
  {
    name: 'template-react-native',
    tools: 'Expo, Expo Router, React Native, zustand, Jest',
    ships: ['i18next', 'Testing Library for React Native component tests'],
    options: ['TanStack Query', 'react-hook-form', 'PostHog', 'dark theme', 'pnpm', '--level'],
    tone: 'ink',
    url: `${TEMPLATES_ROUTE}/react-native/README/`,
  },
];

import beyondCards from '@/features/landing/features/beyond/beyondCards.json';
import type {
  BeyondCard,
  BeyondLink,
} from '@/features/landing/features/beyond/BeyondTemplateTypes.ts';
import {
  BRUTAL_GRAPH_CLI_DOC_ROUTE,
  DOCS_ROUTE,
  GRAPH_ROUTE,
  PACKAGES_HOME_ROUTE,
  PACKAGES_ROUTE,
} from '@/shared/features/links/LinksConfig.ts';

export const BEYOND_CARDS: BeyondCard[] = beyondCards;

export const BEYOND_LINKS: Record<string, BeyondLink[]> = {
  packages: [
    { label: 'The packages', href: PACKAGES_HOME_ROUTE },
    {
      label: 'Add them to an existing project',
      href: `${DOCS_ROUTE}/brutalway/docs/guides/existing-project/`,
    },
  ],
  update: [
    { label: 'How update works', href: `${PACKAGES_ROUTE}/create-brutal/README/#update-a-project` },
  ],
  graph: [
    { label: 'Try it in the browser', href: GRAPH_ROUTE },
    { label: 'Run it locally', href: BRUTAL_GRAPH_CLI_DOC_ROUTE },
  ],
};

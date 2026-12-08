import type { Capabilities, EntryPoint } from '#src/features/root/RootTypes.ts';

export const SIMPLE_VIEW_ID = 'simple';
export const SIMPLE_VIEW_NAME = 'Vue simple';
export const CHANGES_VIEW_ID = 'changes';
export const CHANGES_VIEW_NAME = 'Changements';
export const CYCLES_VIEW_ID = 'cycles';
export const CYCLES_VIEW_NAME = 'Cycles';
export const HOT_VIEW_ID = 'hot';
export const HOT_VIEW_NAME = 'Points chauds';
export const LANDING_FRAGMENT = '#';
export const NO_CAPABILITIES: Capabilities = {};
export const DEFAULT_ENTRY_POINTS: EntryPoint[] = [
  {
    id: SIMPLE_VIEW_ID,
    name: SIMPLE_VIEW_NAME,
    description: 'Parcourir les dossiers, les fichiers et les imports entre eux.',
    view: SIMPLE_VIEW_ID,
    state: {},
  },
  {
    id: 'health',
    name: 'Santé',
    description: 'Repérer les imports circulaires et les fichiers pris dans un cycle.',
    view: SIMPLE_VIEW_ID,
    state: { layer: 'cycles' },
  },
  {
    id: 'hotspots',
    name: 'Points chauds',
    description:
      'Repérer les fichiers les plus importés ou qui importent le plus, et les dossiers couplés.',
    view: SIMPLE_VIEW_ID,
    state: { layer: 'hot' },
  },
  {
    id: CHANGES_VIEW_ID,
    name: CHANGES_VIEW_NAME,
    description: 'Voir ce qu’un commit, une pull request ou vos modifications changent.',
    view: CHANGES_VIEW_ID,
    state: {},
    requires: ['loadComparison'],
  },
];
export const COPY_LABELS = {
  idle: 'Copier le lien',
  copied: 'Lien copié',
  failed: 'Copie impossible',
};
export const LOCAL_LINK_TOOLTIP = 'Ce lien ne fonctionne que sur cette machine.';
export const COPIED_RESET_MS = 2000;
export const IGNORED_NOTICE_TITLE = 'Certaines valeurs du lien ont été ignorées';
export const UNKNOWN_VIEW_NOTICE_TITLE = 'Ce lien pointe vers une vue inconnue';
export const UNAVAILABLE_VIEW_NOTICE_TITLE = 'Cette vue n’est pas disponible ici';
export const DISMISS_LABEL = 'Fermer';

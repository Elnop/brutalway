import type { Capabilities, EntryPoint } from '#src/features/root/RootTypes.ts';

export const SIMPLE_VIEW_ID = 'simple';
export const LANDING_FRAGMENT = '#';
export const NO_CAPABILITIES: Capabilities = {};
export const DEFAULT_ENTRY_POINTS: EntryPoint[] = [
  {
    id: SIMPLE_VIEW_ID,
    name: 'Simple view',
    description: 'Browse folders, files and the imports between them.',
    view: SIMPLE_VIEW_ID,
    state: {},
  },
];
export const COPY_LABELS = {
  idle: 'Copy link',
  copied: 'Link copied',
  failed: 'Copy failed',
};
export const LOCAL_LINK_TOOLTIP = 'This link only works on this machine.';
export const COPIED_RESET_MS = 2000;
export const IGNORED_NOTICE_TITLE = 'Some values in the link were ignored';
export const UNKNOWN_VIEW_NOTICE_TITLE = 'This link points to an unknown view';
export const DISMISS_LABEL = 'Dismiss';

import type { FileGroup } from '#src/features/tree-violations/TreeViolationsTypes.ts';

export const DEFAULT_CATEGORY_FOLDERS = [
  'components',
  'orchestrators',
  'presenters',
  'hooks',
  'styles',
  'types',
  'configs',
  'stores',
  'routes',
  'services',
  'queries',
  'keys',
  'schemas',
  'clients',
  'workers',
  'lib',
];
export const COMPONENT_FOLDERS = new Set(['components', 'orchestrators', 'presenters']);
const NAMED_FILES = [
  /^use[A-Z]/u,
  /(?:Types|Config|Store|Routes|Service|Queries|Keys|Schemas|Client|Worker|Env)\.ts$/u,
  /Content\.tsx?$/u,
  /\.d\.ts$/u,
];
const COMPONENT_FILE = /^[A-Z]\w*\.tsx$/u;
const ORCHESTRATOR_FILE = /(?:Container|Layout|Page)\.tsx$/u;

export const FILE_GROUPS: FileGroup[] = [
  {
    folder: 'components',
    include: [COMPONENT_FILE],
    exclude: NAMED_FILES,
    appliesIn: 'outsideComponentFolders',
  },
  {
    folder: 'orchestrators',
    include: [COMPONENT_FILE, ORCHESTRATOR_FILE],
    exclude: NAMED_FILES,
    appliesIn: 'components',
  },
  {
    folder: 'presenters',
    include: [COMPONENT_FILE],
    exclude: [...NAMED_FILES, ORCHESTRATOR_FILE],
    appliesIn: 'components',
  },
  { folder: 'hooks', include: [/^use[A-Z]\w*\.tsx?$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'styles', include: [/\.css$/u], exclude: [/\.module\.css$/u], appliesIn: 'outsideOwn' },
  { folder: 'types', include: [/Types\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'configs', include: [/Config\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'stores', include: [/Store\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'routes', include: [/Routes\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'services', include: [/Service\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'queries', include: [/Queries\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'keys', include: [/Keys\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'schemas', include: [/Schemas\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'clients', include: [/Client\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'workers', include: [/Worker\.ts$/u], exclude: [], appliesIn: 'outsideOwn' },
  { folder: 'lib', include: [/\.ts$/u], exclude: NAMED_FILES, appliesIn: 'outsideOwn' },
];

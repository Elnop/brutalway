import type { GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';

const UNKNOWN_LABEL = 'cible inconnue';

const KIND_LABELS: Record<string, string> = {
  package: 'paquet',
  builtin: 'module Node',
  http: 'origine HTTP',
};

const SCOPE_LABELS: Record<string, string> = {
  'same-origin': 'même origine',
  unknown: 'appel réseau sans cible',
};

export function externalLabel(external: GraphExternal): string {
  return external.scope === 'unknown' ? UNKNOWN_LABEL : external.name;
}

export function externalKindLabel(external: GraphExternal): string {
  return SCOPE_LABELS[external.scope ?? ''] ?? KIND_LABELS[external.kind] ?? external.kind;
}

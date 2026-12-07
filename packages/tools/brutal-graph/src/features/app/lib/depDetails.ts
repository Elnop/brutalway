import type { DepNode, NodeDetails } from '#src/features/app/AppTypes.ts';
import { externalKindLabel, externalLabel } from '#src/features/app/lib/externalLabel.ts';
import { plural } from '#src/features/app/lib/plural.ts';

export function depDetails(item: DepNode): NodeDetails {
  const kind = externalKindLabel(item.external);
  const files = plural(item.files.length, 'fichier', 'fichiers');
  return {
    kind: 'dep',
    variant: item.external.scope === 'unknown' ? 'dep-unknown' : `dep-${item.external.kind}`,
    folder: false,
    role: null,
    title: `${kind} ${externalLabel(item.external)} — ${files}`,
    meta: '',
    sub: `${kind} · ${files}`,
  };
}

import type { LinkDraft } from '#src/features/analysis/types/AnalyzeTypes.ts';
import type { ImportKind } from '#src/shared/graph-format/GraphTypes.ts';

const KIND_ORDER: ImportKind[] = ['static', 'reexport', 'type', 'dynamic', 'require', 'css'];

export function dedupeLinks(links: LinkDraft[]): LinkDraft[] {
  const kept = new Map<string, LinkDraft>();
  for (const link of links) {
    const key = `${link.from}:${link.to}`;
    const known = kept.get(key);
    if (known === undefined || KIND_ORDER.indexOf(link.kind) < KIND_ORDER.indexOf(known.kind)) {
      kept.set(key, link);
    }
  }
  return [...kept.values()].toSorted((a, b) => a.from - b.from || a.to - b.to);
}

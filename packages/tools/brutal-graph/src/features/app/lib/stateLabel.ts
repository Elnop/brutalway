import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const SHORT_SHA = 7;

export function stateLabel(repo: Graph['repo']): string {
  return repo.commit === null ? 'l’arbre de travail' : repo.commit.slice(0, SHORT_SHA);
}

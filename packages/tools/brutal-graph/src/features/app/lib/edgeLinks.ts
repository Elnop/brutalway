import type { Focus, ItemKey, Reached, VisibleEdge } from '#src/features/app/AppTypes.ts';

function levelOf(levels: ReadonlyMap<ItemKey, number>, reached: Reached, key: ItemKey) {
  return reached.sources.has(key) ? 0 : levels.get(key);
}

function isDirect(edge: VisibleEdge, reached: Reached): boolean {
  const fromSource = reached.sources.has(edge.a);
  const toSource = reached.sources.has(edge.b);
  return (
    (fromSource && !toSource && reached.ahead.get(edge.b) === 1) ||
    (toSource && !fromSource && reached.behind.get(edge.a) === 1)
  );
}

function isChain(edge: VisibleEdge, reached: Reached): boolean {
  const fromAhead = levelOf(reached.ahead, reached, edge.a);
  const toBehind = levelOf(reached.behind, reached, edge.b);
  return (
    (reached.sources.has(edge.a) && reached.sources.has(edge.b)) ||
    (fromAhead !== undefined && levelOf(reached.ahead, reached, edge.b) === fromAhead + 1) ||
    (toBehind !== undefined && levelOf(reached.behind, reached, edge.a) === toBehind + 1)
  );
}

export function edgeLinks(edges: VisibleEdge[], reached: Reached): Pick<Focus, 'direct' | 'chain'> {
  const direct = new Set<string>();
  const chain = new Set<string>();
  for (const edge of edges) {
    if (isDirect(edge, reached)) {
      direct.add(`${edge.a}|${edge.b}`);
    } else if (isChain(edge, reached)) {
      chain.add(`${edge.a}|${edge.b}`);
    }
  }
  return { direct, chain };
}

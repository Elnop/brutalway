import type { Focus, InfoModel, InfoScope } from '#src/features/app/AppTypes.ts';
import { fileBasics } from '#src/features/app/lib/fileBasics.ts';
import { reachFacts } from '#src/features/app/lib/reachFacts.ts';

export function fileInfo(scope: InfoScope, file: number, focus: Focus): InfoModel {
  const basics = fileBasics(scope.graph, file, scope.state.hideTests);
  return { ...basics, facts: [...basics.facts, ...reachFacts(focus)], file };
}

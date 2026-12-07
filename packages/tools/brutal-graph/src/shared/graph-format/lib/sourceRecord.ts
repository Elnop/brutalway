import type { ComparisonSource, SourceRecord } from '#src/shared/graph-format/GraphTypes.ts';

export function sourceRecord(source: ComparisonSource): SourceRecord {
  switch (source.kind) {
    case 'pr':
      return { pr: [String(source.number)] };
    case 'commit':
      return { commit: [source.sha] };
    case 'commits':
      return { base: [source.base], head: [source.head] };
    case 'worktree':
      return { base: [source.base] };
    case 'default':
      return {};
  }
}

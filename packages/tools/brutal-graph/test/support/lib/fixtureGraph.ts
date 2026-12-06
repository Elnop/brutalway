import { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { fixtureFs } from '#test/support/lib/fixtureFs.ts';

export async function fixtureGraph(): Promise<Graph> {
  return analyzeRepo(await fixtureFs(), {
    label: 'fixture',
    toolVersion: '0.0.0',
    now: () => new Date('2026-01-01T00:00:00.000Z'),
  });
}

import {
  CHECK_DOC_LINKS_FILE,
  CHECK_REPO_FILE,
  CHECK_TREE_FILE,
  DEPCRUISE_FILE,
  GITLEAKS_IGNORE_FILE,
  JSCPD_FILE,
  KNIP_FILE,
  KNIP_LISTS,
} from '#src/features/counts/CountsConfig.ts';
import { field } from '#src/features/counts/lib/field.ts';
import { knownViolationCounts } from '#src/features/counts/lib/knownViolationCounts.ts';
import { parseJson } from '#src/features/counts/lib/parseJson.ts';
import { sizeOf } from '#src/features/counts/lib/sizeOf.ts';
import type { Snapshot } from '#src/shared/features/snapshot/SnapshotTypes.ts';

function entries(snapshot: Snapshot, file: string): unknown[] {
  const parsed = parseJson(snapshot.read(file), file);
  return Array.isArray(parsed) ? parsed : [];
}

function depcruiseCount(entry: unknown): [string, number] {
  const rule = field(field(entry, 'rule'), 'name');
  return [`dependency-cruiser ${typeof rule === 'string' ? rule : 'entry'}`, 1];
}

function fingerprints(text: string | undefined): number {
  return (text ?? '').split('\n').filter((line) => line.trim() !== '' && !line.startsWith('#'))
    .length;
}

export function listFileCounts(snapshot: Snapshot): [string, number][] {
  const knip = parseJson(snapshot.read(KNIP_FILE), KNIP_FILE);
  const jscpd = parseJson(snapshot.read(JSCPD_FILE), JSCPD_FILE);
  return [
    ...knownViolationCounts(snapshot, CHECK_TREE_FILE, 'check-tree'),
    ...knownViolationCounts(snapshot, CHECK_REPO_FILE, 'check-repo'),
    ...knownViolationCounts(snapshot, CHECK_DOC_LINKS_FILE, 'check-doc-links'),
    ...entries(snapshot, DEPCRUISE_FILE).map(depcruiseCount),
    ...[...KNIP_LISTS, 'ignoreIssues'].map((key): [string, number] => [
      `knip ${key}`,
      sizeOf(field(knip, key)),
    ]),
    ['jscpd ignore', sizeOf(field(jscpd, 'ignore'))],
    ['gitleaks ignore', fingerprints(snapshot.read(GITLEAKS_IGNORE_FILE))],
  ];
}

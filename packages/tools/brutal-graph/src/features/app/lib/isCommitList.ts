import { isNullableString, isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';
import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

function isCommit(value: unknown): value is CommitInfo {
  return (
    isRecord(value) &&
    isString(value.sha) &&
    isNullableString(value.parent) &&
    isString(value.subject) &&
    isString(value.date)
  );
}

export function isCommitList(value: unknown): value is CommitInfo[] {
  return Array.isArray(value) && value.every(isCommit);
}

import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

const FIELD_SEPARATOR = '\u001f';
const RECORD_SEPARATOR = '\u001e';

function commitOfRecord(record: string): CommitInfo[] {
  const [sha = '', parents = '', date = '', ...subject] = record.trim().split(FIELD_SEPARATOR);
  if (sha === '') {
    return [];
  }
  return [
    { sha, parent: parents.split(' ')[0] || null, subject: subject.join(FIELD_SEPARATOR), date },
  ];
}

export function parseCommitLog(text: string): CommitInfo[] {
  return text.split(RECORD_SEPARATOR).flatMap(commitOfRecord);
}

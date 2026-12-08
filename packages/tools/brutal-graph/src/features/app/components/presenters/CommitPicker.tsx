import type { ReactElement } from 'react';
import { CHANGES_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

type CommitPickerProps = {
  commits: CommitInfo[];
  current: string | null;
  onPick: (sha: string) => void;
};

const SHORT_SHA = 7;

function listsCommit(commits: CommitInfo[], current: string | null): boolean {
  return current === null || commits.some((commit) => commit.sha === current);
}

function labelOf(commit: CommitInfo): string {
  return `${commit.sha.slice(0, SHORT_SHA)} ${commit.subject}`;
}

export function CommitPicker({ commits, current, onPick }: CommitPickerProps): ReactElement {
  return (
    <select
      className="bg-changes-select bg-mono"
      aria-label={CHANGES_TEXTS.list}
      value={current ?? ''}
      onChange={(event) => onPick(event.target.value)}
    >
      <option value="" disabled>
        {CHANGES_TEXTS.choose}
      </option>
      {listsCommit(commits, current) ? null : (
        <option value={current ?? ''}>{(current ?? '').slice(0, SHORT_SHA)}</option>
      )}
      {commits.map((commit) => (
        <option key={commit.sha} value={commit.sha} disabled={commit.parent === null}>
          {labelOf(commit)}
        </option>
      ))}
    </select>
  );
}

import type { Finding } from '#src/features/findings/FindingsTypes.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

export function reportedFindings(
  findings: readonly Finding[],
  files: ReadonlySet<string> | undefined,
): string[] {
  return findings
    .filter(({ File }) => files === undefined || files.has(File))
    .toSorted((a, b) => a.File.localeCompare(b.File) || a.StartLine - b.StartLine)
    .map(({ File, StartLine, RuleID, Description, Fingerprint }) =>
      fillMessage('findings.reported', {
        file: File,
        line: StartLine,
        rule: RuleID,
        description: Description.replace(/\.$/u, ''),
        fingerprint: Fingerprint,
      }),
    );
}

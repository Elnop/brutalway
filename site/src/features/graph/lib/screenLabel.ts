const SHORT_COMMIT_LENGTH = 7;

export function screenLabel(repository: string, commit: string | null): string {
  if (commit === null) return repository;
  return `${repository} @${commit.slice(0, SHORT_COMMIT_LENGTH)}`;
}

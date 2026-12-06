import { MAX_GITHUB_FILES } from '#src/features/github-source/GithubSourceConfig.ts';
import type { GithubLoadError } from '#src/features/github-source/GithubSourceTypes.ts';

export function tooManyFilesError(sourceCount: number): GithubLoadError | null {
  if (sourceCount <= MAX_GITHUB_FILES) {
    return null;
  }
  return {
    code: 'too-many-files',
    message:
      `Ce dépôt contient ${sourceCount} fichiers source, au-delà de la limite de ` +
      `${MAX_GITHUB_FILES}. Lancez \`npx brutal-graph\` en local.`,
  };
}

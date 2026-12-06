import type { GithubLoadError } from '#src/features/github-source/GithubSourceTypes.ts';

function rateLimitMessage(response: Response): string {
  const reset = Number(response.headers.get('x-ratelimit-reset'));
  const resetAt = reset > 0 ? new Date(reset * 1000).toISOString() : 'inconnue';
  return `Limite de requêtes GitHub atteinte (sans jeton). Réessayez après ${resetAt}.`;
}

export function mapHttpError(response: Response): GithubLoadError {
  if (response.status === 404) {
    return {
      code: 'not-found',
      message: 'Dépôt, branche ou fichier introuvable (le dépôt doit être public).',
    };
  }
  if (response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0') {
    return { code: 'rate-limited', message: rateLimitMessage(response) };
  }
  return { code: 'network', message: `GitHub a répondu avec le statut ${response.status}.` };
}

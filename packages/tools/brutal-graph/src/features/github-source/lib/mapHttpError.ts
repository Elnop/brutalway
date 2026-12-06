import type { GithubLoadError } from '#src/features/github-source/GithubSourceTypes.ts';

function rateLimitMessage(response: Response): string {
  const reset = Number(response.headers.get('x-ratelimit-reset'));
  const retryAfter = Number(response.headers.get('retry-after'));
  const prefix = 'Limite de requêtes GitHub atteinte (sans jeton).';
  if (reset > 0) {
    return `${prefix} Réessayez après ${new Date(reset * 1000).toISOString()}.`;
  }
  if (retryAfter > 0) {
    return `${prefix} Réessayez dans ${retryAfter} secondes.`;
  }
  return `${prefix} Réessayez dans quelques minutes.`;
}

function isRateLimited(response: Response): boolean {
  return (
    response.status === 429 ||
    (response.status === 403 &&
      (response.headers.get('x-ratelimit-remaining') === '0' ||
        response.headers.has('retry-after')))
  );
}

export function mapHttpError(response: Response): GithubLoadError {
  if (response.status === 404) {
    return {
      code: 'not-found',
      message: 'Dépôt, branche ou fichier introuvable (le dépôt doit être public).',
    };
  }
  if (isRateLimited(response)) {
    return { code: 'rate-limited', message: rateLimitMessage(response) };
  }
  return { code: 'network', message: `GitHub a répondu avec le statut ${response.status}.` };
}

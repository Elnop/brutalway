import { describe, expect, it } from 'vitest';
import type { GithubLoadError } from 'brutal-graph/analyze';
import { githubErrorMessage } from '@/features/graph/lib/githubErrorMessage.ts';

const FRENCH_MARKERS = /[àâçéèêëîïôùûœ]|dépôt|limite/iu;

const CODES: GithubLoadError['code'][] = [
  'not-found',
  'rate-limited',
  'truncated',
  'too-many-files',
  'network',
];

describe('githubErrorMessage', () => {
  it.each(CODES)('writes English copy for %s', (code) => {
    const message = githubErrorMessage({ code, message: 'Dépôt introuvable' });

    expect(message).not.toBe('Dépôt introuvable');
    expect(message).not.toMatch(FRENCH_MARKERS);
    expect(message.length).toBeGreaterThan(10);
  });

  it('explains a missing repository', () => {
    expect(githubErrorMessage({ code: 'not-found', message: '' })).toBe(
      'Repository not found. Check the URL, and that the repository is public.',
    );
  });

  it('asks to try again later on a rate limit', () => {
    expect(githubErrorMessage({ code: 'rate-limited', message: '' })).toBe(
      'GitHub rate limit reached, try again later.',
    );
  });

  it('explains a truncated tree', () => {
    expect(githubErrorMessage({ code: 'truncated', message: '' })).toBe(
      'This repository is too large to analyze in the browser.',
    );
  });

  it('explains too many files', () => {
    expect(githubErrorMessage({ code: 'too-many-files', message: '' })).toBe(
      'This repository has too many files to analyze in the browser.',
    );
  });

  it('explains a network failure', () => {
    expect(githubErrorMessage({ code: 'network', message: '' })).toBe(
      'Could not reach GitHub. Check your connection and try again.',
    );
  });
});

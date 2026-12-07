import { parseGithubUrl } from 'brutal-graph/analyze';
import type { GraphInput } from '@/features/graph/GraphTypes.ts';

const EMPTY_MESSAGE = 'Paste a GitHub repository URL, like github.com/owner/repo.';
const INVALID_MESSAGE =
  'This is not a GitHub repository URL. Use github.com/owner/repo or owner/repo.';

const SSH_PREFIX = /^git@github\.com:/u;
const QUERY_OR_FRAGMENT = /[?#].*$/u;
const GIT_SUFFIX = /\.git$/u;
const TRAILING_SLASHES = /\/+$/u;
const HOST_PREFIX = /^(?:https?:\/\/)?(?:www\.)?github\.com\//u;

function treeSegments(segments: string[]): string[] {
  const [owner = '', repo = '', kind = '', ref = '', ...path] = segments;
  if (kind === 'blob') return [owner, repo, 'tree', ref, ...path.slice(0, -1)];
  return kind === 'tree' || kind === '' ? segments : [owner, repo];
}

function normalize(text: string): string {
  const stripped = text
    .trim()
    .replace(QUERY_OR_FRAGMENT, '')
    .replace(GIT_SUFFIX, '')
    .replace(TRAILING_SLASHES, '')
    .replace(SSH_PREFIX, '');
  const path = stripped.replace(HOST_PREFIX, '');
  const isGithubPath = path !== stripped || !(path.split('/')[0] ?? '').includes('.');
  return isGithubPath ? treeSegments(path.split('/')).join('/') : path;
}

export function graphInput(text: string): GraphInput {
  if (text.trim() === '') return { kind: 'error', message: EMPTY_MESSAGE };
  const ref = parseGithubUrl(normalize(text));
  return ref === null ? { kind: 'error', message: INVALID_MESSAGE } : { kind: 'github', ref };
}

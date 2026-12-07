import { parseGithubUrl } from 'brutal-graph/analyze';
import type { GraphInput } from '@/features/graph/GraphTypes.ts';

const EMPTY_MESSAGE = 'Paste a GitHub repository URL, like github.com/owner/repo.';
const INVALID_MESSAGE =
  'This is not a GitHub repository URL. Use github.com/owner/repo or owner/repo.';

const SSH_PREFIX = /^git@github\.com:/u;
const QUERY_OR_FRAGMENT = /[?#].*$/u;
const GIT_SUFFIX = /\.git$/u;
const TRAILING_SLASHES = /\/+$/u;
const OTHER_PAGE =
  /^((?:(?:https?:\/\/)?(?:www\.)?github\.com\/)?[^/]+\/[^/]+)\/(?!tree\/|blob\/).*$/u;
const BLOB_FORM = /^(.*?)\/blob\/([^/]+)\/(.+)$/u;

function folderOf(path: string): string {
  const index = path.lastIndexOf('/');
  return index === -1 ? '' : path.slice(0, index);
}

function blobToTree(text: string): string {
  const match = BLOB_FORM.exec(text);
  if (match === null) return text;
  const [, base = '', ref = '', path = ''] = match;
  const folder = folderOf(path);
  return folder === '' ? `${base}/tree/${ref}` : `${base}/tree/${ref}/${folder}`;
}

function keepOwnerAndRepo(text: string): string {
  return text.replace(OTHER_PAGE, '$1');
}

function normalize(text: string): string {
  const stripped = text
    .trim()
    .replace(QUERY_OR_FRAGMENT, '')
    .replace(GIT_SUFFIX, '')
    .replace(TRAILING_SLASHES, '')
    .replace(SSH_PREFIX, '');
  return keepOwnerAndRepo(blobToTree(stripped));
}

export function graphInput(text: string): GraphInput {
  if (text.trim() === '') return { kind: 'error', message: EMPTY_MESSAGE };
  const ref = parseGithubUrl(normalize(text));
  return ref === null ? { kind: 'error', message: INVALID_MESSAGE } : { kind: 'github', ref };
}

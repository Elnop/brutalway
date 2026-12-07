import type { DocSource } from '@/features/docs/DocsTypes.ts';
import { githubFileUrl } from '@/features/docs/lib/githubUrls.ts';

function encodedSegments(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

export function docHref(source: DocSource, path: string): string {
  return `${source.route}/${source.key}/${encodedSegments(path.replace(/\.md$/u, ''))}/`;
}

export function docFilePath(source: DocSource, segment: string): string {
  return segment === source.roadmap ? segment : `${segment}.md`;
}

export function sourcePath(source: DocSource, path: string): string {
  const prefix = source.directory === '' ? '' : `${source.directory}/`;
  return path.startsWith(prefix) ? path.slice(prefix.length) : path;
}

export function docSourceUrl(source: DocSource, path: string): string {
  return path === source.roadmap
    ? `https://github.com/${source.repo}/issues`
    : githubFileUrl(source, path);
}

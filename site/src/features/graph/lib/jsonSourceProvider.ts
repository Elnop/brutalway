import { parseGithubUrl } from 'brutal-graph/analyze';
import type { Graph } from 'brutal-graph/analyze';
import type { SourceProvider } from 'brutal-graph/app';
import { githubBlobUrl } from '@/features/graph/lib/githubSourceProvider.ts';

function githubOpenUrl({ url, commit }: Graph['repo']): SourceProvider['openUrl'] {
  const ref = url === null || commit === null ? null : parseGithubUrl(url);
  if (ref === null || commit === null) return () => null;
  return (path) => githubBlobUrl(ref.owner, ref.repo, commit, path);
}

export function jsonSourceProvider(graph: Graph): SourceProvider {
  const contents = new Map(graph.files.map((file) => [file.path, file.content]));
  return {
    read: (path) => Promise.resolve(contents.get(path) ?? null),
    openUrl: githubOpenUrl(graph.repo),
  };
}

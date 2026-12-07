import { memorySourceFs, parseGithubUrl } from 'brutal-graph/analyze';
import type { Graph } from 'brutal-graph/analyze';
import type { SourceProvider } from 'brutal-graph/app';
import { githubSourceProvider } from '@/features/graph/lib/githubSourceProvider.ts';

function githubOpenUrl(repo: Graph['repo']): SourceProvider['openUrl'] {
  const ref = repo.url === null || repo.commit === null ? null : parseGithubUrl(repo.url);
  if (ref === null || repo.commit === null) return () => null;
  return githubSourceProvider(memorySourceFs('', {}), ref.owner, ref.repo, repo.commit).openUrl;
}

export function jsonSourceProvider(graph: Graph): SourceProvider {
  const contents = new Map(graph.files.map((file) => [file.path, file.content]));
  return {
    read: (path) => Promise.resolve(contents.get(path) ?? null),
    openUrl: githubOpenUrl(graph.repo),
  };
}

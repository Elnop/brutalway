export function rawMarkdownPath(urlPath: string): string {
  return `${urlPath.replaceAll(/^\/+|\/+$/gu, '')}.md`;
}

import { lastSegment } from '#src/features/app/lib/lastSegment.ts';

function twoSegments(path: string): string {
  return path.split('/').slice(-2).join('/');
}

export function shortLabels(paths: string[]): string[] {
  const names = paths.map(lastSegment);
  return paths.map((path, position) => {
    const name = names[position] ?? path;
    return names.filter((other) => other === name).length > 1 ? twoSegments(path) : name;
  });
}

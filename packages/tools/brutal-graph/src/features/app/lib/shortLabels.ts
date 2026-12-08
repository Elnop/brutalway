function tail(path: string, depth: number): string {
  return path.split('/').slice(-depth).join('/');
}

function labelOf(path: string, paths: string[]): string {
  const depths = path.split('/').length;
  for (let depth = 1; depth < depths; depth += 1) {
    const clashes = paths.filter((other) => tail(other, depth) === tail(path, depth));
    if (clashes.length === 1) {
      return tail(path, depth);
    }
  }
  return path;
}

export function shortLabels(paths: string[]): string[] {
  return paths.map((path) => labelOf(path, paths));
}

const TYPESCRIPT_EXTENSION = /\.tsx?$/u;

export function stripExtension(path: string): string {
  return path.replace(TYPESCRIPT_EXTENSION, '');
}

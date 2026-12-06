export function baseName(filePath: string): string {
  return filePath.slice(filePath.lastIndexOf('/') + 1);
}

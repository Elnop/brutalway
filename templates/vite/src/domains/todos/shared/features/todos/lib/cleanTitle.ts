export function cleanTitle(title: string): string {
  return title.trim().replaceAll(/\s+/gu, ' ');
}

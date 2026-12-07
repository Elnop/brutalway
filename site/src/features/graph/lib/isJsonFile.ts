const JSON_NAME = /\.json$/iu;

export function isJsonFile(file: File): boolean {
  return JSON_NAME.test(file.name) || file.type === 'application/json';
}

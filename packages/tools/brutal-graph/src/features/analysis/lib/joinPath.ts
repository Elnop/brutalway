export function joinPath(folder: string, name: string): string {
  return folder === '' ? name : `${folder}/${name}`;
}

type ParserLang = 'js' | 'jsx' | 'ts' | 'tsx';

const LANG_BY_EXTENSION: Record<string, ParserLang> = {
  ts: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'tsx',
  jsx: 'jsx',
};

export function langOfPath(path: string): ParserLang {
  const extension = path.slice(path.lastIndexOf('.') + 1);
  return LANG_BY_EXTENSION[extension] ?? 'js';
}

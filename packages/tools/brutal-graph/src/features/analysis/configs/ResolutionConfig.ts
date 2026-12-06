export const RESOLUTION_EXTENSIONS: string[] = [
  '.ts',
  '.tsx',
  '.d.ts',
  '.mts',
  '.cts',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.css',
];
export const TYPESCRIPT_SOURCES_OF: Record<string, string[]> = {
  '.js': ['.ts', '.tsx', '.d.ts'],
  '.jsx': ['.tsx'],
  '.mjs': ['.mts'],
  '.cjs': ['.cts'],
};
export const EXPORT_CONDITIONS: string[] = ['import', 'default', 'require'];
export const INDEX_NAMES: string[] = ['index'];
export const BUILD_FOLDER = 'dist';
export const SOURCE_FOLDER = 'src';
export const BUILD_EXTENSION = /(?:\.d)?\.[cm]?[jt]sx?$/u;

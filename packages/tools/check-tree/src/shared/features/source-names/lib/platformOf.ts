import { DEFAULT_PLATFORMS } from '#src/shared/features/source-names/SourceNamesConfig.ts';

export function platformOf(
  fileName: string,
  platforms: readonly string[] = DEFAULT_PLATFORMS,
): string | undefined {
  const parts = fileName.split('.');
  const platform = parts.at(-2);
  if (parts.length < 3 || platform === undefined || !platforms.includes(platform)) return undefined;
  return platform;
}

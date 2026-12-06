import { FORMAT_VERSION } from '#src/features/graph-format/GraphConfig.ts';
import type { VersionCheck } from '#src/features/graph-format/GraphTypes.ts';

const VERSION_PATTERN = /^(\d+)\.(\d+)$/u;

function readVersion(version: string): { major: number; minor: number } | null {
  const match = VERSION_PATTERN.exec(version);
  if (match === null) {
    return null;
  }
  return { major: Number(match[1]), minor: Number(match[2]) };
}

export function checkFormatVersion(version: unknown, supported = FORMAT_VERSION): VersionCheck {
  if (typeof version !== 'string') {
    return 'invalid';
  }
  const found = readVersion(version);
  const reference = readVersion(supported);
  if (found === null || reference === null) {
    return 'invalid';
  }
  if (found.major > reference.major) {
    return 'newer-major';
  }
  if (found.major === reference.major && found.minor > reference.minor) {
    return 'newer-minor';
  }
  return 'ok';
}

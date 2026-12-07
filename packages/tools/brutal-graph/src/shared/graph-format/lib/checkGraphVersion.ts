import { FORMAT_VERSION, SUPPORTED_MAJORS } from '#src/shared/graph-format/GraphConfig.ts';
import {
  checkFormatVersion,
  readFormatVersion,
} from '#src/shared/graph-format/lib/checkFormatVersion.ts';

function describeNewerVersion(version: string): string {
  return (
    `This brutal-graph file uses format ${version}, ` +
    `newer than the supported ${FORMAT_VERSION}. Update brutal-graph to read it.`
  );
}

function describeUnsupportedVersion(version: string): string {
  const supported = SUPPORTED_MAJORS.map((major) => `${major}.x`).join(', ');
  return (
    `This brutal-graph file uses format ${version}, which this version cannot read. ` +
    `Supported formats: ${supported}. Update brutal-graph to read newer files.`
  );
}

export function checkGraphVersion(version: string): { error: string } | { warning: string | null } {
  const found = readFormatVersion(version);
  if (found === null) {
    return { error: `This file is not a brutal-graph graph: invalid format version "${version}".` };
  }
  if (!SUPPORTED_MAJORS.includes(found.major)) {
    return { error: describeUnsupportedVersion(version) };
  }
  const newer = checkFormatVersion(version) === 'newer-minor';
  return { warning: newer ? describeNewerVersion(version) : null };
}

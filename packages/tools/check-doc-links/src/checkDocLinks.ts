#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { projectContext } from '#src/features/local-links/lib/projectContext.ts';
import { resolveLocally } from '#src/features/local-links/lib/resolveLocally.ts';
import { KNOWN_VIOLATIONS_FILE } from '#src/features/known-violations/KnownViolationsConfig.ts';
import {
  shrinkKnownViolations,
  unknownViolations,
  writeKnownViolations,
} from '#src/features/known-violations/lib/knownViolations.ts';
import { findingViolations } from '#src/features/local-checks/lib/findingViolations.ts';
import { localFindings } from '#src/features/local-checks/lib/localFindings.ts';
import { linksToCheck } from '#src/features/markdown-links/lib/linksToCheck.ts';
import { markdownFiles } from '#src/features/markdown-links/lib/markdownFiles.ts';
import { readSettings } from '#src/features/markdown-links/lib/readSettings.ts';
import { checkRemoteLinks } from '#src/features/remote-links/lib/checkRemoteLinks.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { ExternalLink, LinkResult } from '#src/shared/features/links/LinksTypes.ts';

function report(link: ExternalLink, result: LinkResult): string {
  const values = { doc: link.doc, line: link.line, url: link.url, reason: result.reason };
  if (result.verdict === 'dead') return fillMessage('gone', values);
  return fillMessage('unsure', values);
}

try {
  const { values: options } = parseArgs({
    options: {
      local: { type: 'boolean' },
      'write-known-violations': { type: 'boolean' },
      'shrink-known-violations': { type: 'boolean' },
    },
  });
  if (options['write-known-violations'] === true && options['shrink-known-violations'] === true) {
    throw new Error(fillMessage('bothKnownFlags'));
  }
  const cwd = process.cwd();
  const settings = readSettings(cwd);
  const docs = markdownFiles(cwd, settings);
  const violations = findingViolations(localFindings(docs, cwd, settings));
  if (options['write-known-violations'] === true) {
    writeKnownViolations(violations, KNOWN_VIOLATIONS_FILE);
    process.exit();
  }
  if (options['shrink-known-violations'] === true) {
    shrinkKnownViolations(violations, KNOWN_VIOLATIONS_FILE);
  }
  const localProblems = unknownViolations(violations, KNOWN_VIOLATIONS_FILE);
  for (const problem of localProblems) process.stderr.write(`${problem}\n`);
  if (options.local === true) {
    process.exitCode = localProblems.length === 0 ? 0 : 1;
    process.exit();
  }
  const links = linksToCheck(docs, settings);
  const context = projectContext(cwd);
  const results = new Map<string, LinkResult>();
  const remote: string[] = [];
  for (const url of new Set(links.map((link) => link.url))) {
    const local = resolveLocally(url, context);
    if (local === undefined) remote.push(url);
    else results.set(url, local);
  }

  const remoteCheck = await checkRemoteLinks(cwd, remote, Date.now());
  if (remoteCheck.unchecked > 0) {
    process.stderr.write(
      `check-doc-links: offline, ${remoteCheck.unchecked} external links not checked.\n`,
    );
  }
  for (const [url, result] of remoteCheck.results) results.set(url, result);

  let dead = 0;
  for (const link of links) {
    const result = results.get(link.url);
    if (result === undefined || result.verdict === 'alive') continue;
    if (result.verdict === 'dead') dead += 1;
    process.stderr.write(`${report(link, result)}\n`);
  }
  process.exitCode = dead === 0 && localProblems.length === 0 ? 0 : 1;
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}

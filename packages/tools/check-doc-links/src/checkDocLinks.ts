#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { projectContext } from '#src/features/local-links/lib/projectContext.ts';
import { resolveLocally } from '#src/features/local-links/lib/resolveLocally.ts';
import { localFindings } from '#src/features/local-checks/lib/localFindings.ts';
import { linksToCheck } from '#src/features/markdown-links/lib/linksToCheck.ts';
import { markdownFiles } from '#src/features/markdown-links/lib/markdownFiles.ts';
import { readSettings } from '#src/features/markdown-links/lib/readSettings.ts';
import { checkRemoteLinks } from '#src/features/remote-links/lib/checkRemoteLinks.ts';
import { fillMessage } from '#src/shared/messages/fillMessage.ts';
import type { ExternalLink, LinkResult } from '#src/shared/links/LinksTypes.ts';

function report(link: ExternalLink, result: LinkResult): string {
  const values = { doc: link.doc, line: link.line, url: link.url, reason: result.reason };
  if (result.verdict === 'dead') return fillMessage('gone', values);
  return fillMessage('unsure', values);
}

const { values: options } = parseArgs({ options: { local: { type: 'boolean' } } });
const cwd = process.cwd();
const settings = readSettings(cwd);
const docs = markdownFiles(cwd, settings);
const findings = localFindings(docs, cwd, settings);
for (const finding of findings) process.stderr.write(`${finding.message}\n`);
if (options.local === true) {
  process.exitCode = findings.length === 0 ? 0 : 1;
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
process.exitCode = dead === 0 && findings.length === 0 ? 0 : 1;

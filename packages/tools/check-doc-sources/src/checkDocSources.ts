#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { changedFiles } from '#src/shared/features/changed-files/changedFiles.ts';
import { citations } from '#src/features/citations/lib/citations.ts';
import { markdownFiles } from '#src/features/citations/lib/markdownFiles.ts';
import { readSettings } from '#src/features/citations/lib/readSettings.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import { staleCitations } from '#src/features/citations/lib/staleCitations.ts';

const { values } = parseArgs({ options: { base: { type: 'string' } } });

const cwd = process.cwd();

function changedOrUndefined(): Set<string> | undefined {
  try {
    return changedFiles(cwd, values.base);
  } catch {
    return undefined;
  }
}

const changed = changedOrUndefined();
if (changed === undefined) {
  const base = values.base === undefined ? '' : ` ${values.base}`;
  process.stderr.write(
    `check-doc-sources: no git history to compare with${base}, nothing checked.\n`,
  );
} else {
  const settings = readSettings(cwd);
  const cited = markdownFiles(cwd, settings).flatMap((doc) => citations(cwd, doc));
  for (const citation of staleCitations(cited, changed, settings.ignoreSources)) {
    process.stderr.write(`${fillMessage('stale', citation)}\n`);
  }
}

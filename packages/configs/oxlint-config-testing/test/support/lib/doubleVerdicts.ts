import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import messages from '#src/messages.json' with { type: 'json' };

const FIXTURES = fileURLToPath(new URL('../../../fixtures', import.meta.url));
const OXLINT_BIN = fileURLToPath(new URL('bin/oxlint', import.meta.resolve('oxlint/package.json')));
const TYPED = 'testing(double-types-its-source)';

type TypedDiagnostic = { file: string; line: number; id: string };

function matchesTemplate(template: string, message: string): boolean {
  const fragments = template.split(/\{\{\w+\}\}/u);
  return (
    message.startsWith(fragments[0] ?? '') &&
    message.endsWith(fragments.at(-1) ?? '') &&
    fragments.every((fragment) => message.includes(fragment))
  );
}

function messageId(message: string): string {
  const found = Object.entries(messages).find(([, text]) => matchesTemplate(text, message));
  return found?.[0] ?? message;
}

function typedDiagnostics(): TypedDiagnostic[] {
  const run = spawnSync(
    process.execPath,
    [OXLINT_BIN, '-c', 'oxlint.config.ts', '--format', 'json', 'test/support/mocks/typed'],
    { cwd: FIXTURES, encoding: 'utf8' },
  );
  const report: {
    diagnostics: {
      filename: string;
      code: string;
      message: string;
      labels: { span: { line: number } }[];
    }[];
  } = JSON.parse(run.stdout);
  return report.diagnostics
    .filter((diagnostic) => diagnostic.code === TYPED)
    .map((diagnostic) => ({
      file: diagnostic.filename.replace(/^.*\//u, '').replace(/\.ts$/u, ''),
      line: diagnostic.labels[0]?.span.line ?? 0,
      id: messageId(diagnostic.message),
    }));
}

const TYPED_DIAGNOSTICS = typedDiagnostics();

export function diagnosedFiles(): string[] {
  return TYPED_DIAGNOSTICS.map((diagnostic) => diagnostic.file);
}

export function verdictsOf(file: string): string[] {
  return TYPED_DIAGNOSTICS.filter((diagnostic) => diagnostic.file === file).map(
    (diagnostic) => `${diagnostic.line} ${diagnostic.id}`,
  );
}

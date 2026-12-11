import type { Failure } from '@/features/landing/features/errors/ErrorShowcaseTypes.ts';

type ErrorTerminalProps = {
  failure: Failure | undefined;
};

export function ErrorTerminal({ failure }: ErrorTerminalProps) {
  return (
    <>
      <pre
        className="terminal error-showcase-terminal"
        role="tabpanel"
        id="error-panel"
        tabIndex={0}
        aria-labelledby={`error-tab-${failure?.id}`}
      >
        {'$ npm run check\n\n'}
        {failure?.isError === true && <span className="terminal-error">error</span>}
        {failure?.output}
      </pre>
      <p className="error-showcase-tool">Checked by {failure?.tool}</p>
    </>
  );
}

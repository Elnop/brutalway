import { useState } from 'react';
import '@/features/landing/features/errors/error-showcase.css';
import { ErrorTerminal } from '@/features/landing/features/errors/components/ErrorTerminal.tsx';
import { ErrorTabs } from '@/features/landing/features/errors/components/ErrorTabs.tsx';
import { CHECK_RUNS, FAILURES } from '@/features/landing/features/errors/ErrorShowcaseConfig.ts';

export function ErrorShowcase() {
  const [selectedId, setSelectedId] = useState(FAILURES[0]?.id ?? '');
  const selected = FAILURES.find((error) => error.id === selectedId);
  return (
    <section className="error-showcase container">
      <div className="error-showcase-text reveal reveal-from-left">
        <h2 className="section-title">The error is the documentation</h2>
        <p>
          Nobody learns the conventions first. A message teaches each one at the moment it is
          broken, with the file, the rule and the fix. One tab per checker.
        </p>
        <p className="error-showcase-runs">
          <code>npm run check</code> runs {CHECK_RUNS.join(', ')}.
        </p>
      </div>
      <div className="error-showcase-demo reveal reveal-from-right">
        <ErrorTabs errors={FAILURES} selectedId={selectedId} onSelect={setSelectedId} />
        <ErrorTerminal failure={selected} />
      </div>
    </section>
  );
}

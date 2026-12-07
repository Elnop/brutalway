import type { ReactElement } from 'react';
import type { InfoAction, PathPanel, PathStep, ViewAction } from '#src/features/app/AppTypes.ts';

type PathBlockProps = { path: PathPanel; onAction: (action: ViewAction) => void };

type PathStepsProps = { steps: PathStep[] };

type PathButtonsProps = { actions: InfoAction[]; onAction: (action: ViewAction) => void };

function focusNode(file: number): void {
  document
    .querySelector<HTMLElement>(`[data-node-key="f:${file}"]`)
    ?.focus({ preventScroll: true });
}

function PathSteps({ steps }: PathStepsProps): ReactElement {
  return (
    <ol className="bg-path-steps">
      {steps.map((step) => (
        <li key={step.id}>
          <button
            type="button"
            title={step.label}
            className="bg-path-step bg-mono"
            onClick={() => focusNode(step.file)}
          >
            <span className="bg-ellipsis">{step.label}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function PathButtons({ actions, onAction }: PathButtonsProps): ReactElement {
  return (
    <div className="bg-info-actions">
      {actions.map((entry) => (
        <button
          key={entry.label}
          type="button"
          className="bg-action"
          onClick={() => onAction(entry.action)}
        >
          {entry.label}
        </button>
      ))}
    </div>
  );
}

export function PathBlock({ path, onAction }: PathBlockProps): ReactElement {
  return (
    <section aria-label={path.title} className="bg-path">
      <div className="bg-path-title">{path.title}</div>
      {path.message !== null && <p className="bg-path-message">{path.message}</p>}
      {path.position !== null && <div className="bg-path-position">{path.position}</div>}
      <PathSteps steps={path.steps} />
      <PathButtons actions={path.actions} onAction={onAction} />
    </section>
  );
}

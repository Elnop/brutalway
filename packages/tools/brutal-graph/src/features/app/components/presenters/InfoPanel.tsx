import type { ReactElement } from 'react';
import type { InfoPanelModel, ViewAction } from '#src/features/app/AppTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import { InfoListBlock } from '#src/features/app/components/presenters/InfoListBlock.tsx';
import { ExternalUseBlock } from '#src/features/app/components/presenters/ExternalUseBlock.tsx';
import { PathBlock } from '#src/features/app/components/presenters/PathBlock.tsx';
import { sourceOpener } from '#src/features/app/lib/sourceOpener.ts';
import { SourceBlock } from '#src/features/app/components/presenters/SourceBlock.tsx';

type InfoPanelProps = {
  info: InfoPanelModel;
  sources: SourceProvider | undefined;
  onAction: (action: ViewAction) => void;
};

type InfoHeadProps = { info: InfoPanelModel; onAction: (action: ViewAction) => void };

type InfoFactsProps = { facts: Array<[string, string]> };

type InfoActionsProps = { info: InfoPanelModel; onAction: (action: ViewAction) => void };

function InfoHead({ info, onAction }: InfoHeadProps): ReactElement {
  return (
    <div className="bg-info-head">
      <div className="bg-info-kind-row">
        <span className="bg-info-kind">{info.kind}</span>
        <button
          type="button"
          aria-label="Masquer les détails"
          className="bg-side-hide bg-info-hide"
          onClick={() => onAction({ type: 'panel', side: 'info', open: false })}
        >
          »
        </button>
      </div>
      <div className="bg-info-title bg-mono">{info.title}</div>
      <InfoFacts facts={info.facts} />
      <InfoActions info={info} onAction={onAction} />
    </div>
  );
}

function InfoFacts({ facts }: InfoFactsProps): ReactElement {
  return (
    <div className="bg-facts">
      {facts.map(([label, value]) => (
        <div key={label} className="bg-fact">
          <div className="bg-fact-value">{value}</div>
          <div className="bg-fact-label">{label}</div>
        </div>
      ))}
    </div>
  );
}

function InfoActions({ info, onAction }: InfoActionsProps): ReactElement | null {
  if (info.actions.length === 0) {
    return null;
  }
  return (
    <div className="bg-info-actions">
      {info.actions.map((entry) => (
        <button
          key={entry.label}
          type="button"
          className={`bg-action${entry.primary ? ' bg-action-primary' : ''}`}
          onClick={() => onAction(entry.action)}
        >
          {entry.label}
        </button>
      ))}
    </div>
  );
}

export function InfoPanel({ info, sources, onAction }: InfoPanelProps): ReactElement {
  return (
    <aside aria-label="Détails" className="bg-side bg-side-right">
      <InfoHead info={info} onAction={onAction} />
      {info.path !== null && <PathBlock path={info.path} onAction={onAction} />}
      {info.lists.map((list) => (
        <InfoListBlock key={list.label} list={list} onAction={onAction} />
      ))}
      {info.uses.map((section) => (
        <ExternalUseBlock
          key={section.label}
          section={section}
          opener={info.source === null ? null : sourceOpener(sources, info.source.path)}
          onAction={onAction}
        />
      ))}
      {info.source !== null && (
        <SourceBlock key={info.source.path} source={info.source} sources={sources} />
      )}
    </aside>
  );
}

import type { ReactElement, ReactNode } from 'react';
import type { ExportBinding, HeaderSlots } from '#src/features/app/components/ComponentTypes.ts';
import { TrailNav } from '#src/features/app/components/presenters/TrailNav.tsx';
import { ExportMenu } from '#src/features/app/components/presenters/ExportMenu.tsx';
import type {
  HeaderFigure,
  HeaderModel,
  TrailModel,
  ViewAction,
} from '#src/features/app/AppTypes.ts';

type AppHeaderProps = {
  header: HeaderModel;
  trail: TrailModel;
  slots: HeaderSlots;
  exporter: ExportBinding;
  onAction: (action: ViewAction) => void;
};

function hasContent(slot: ReactNode): boolean {
  return slot !== undefined && slot !== null && slot !== false;
}

type HomeButtonProps = { onHome: () => void };

function HomeButton({ onHome }: HomeButtonProps): ReactElement {
  return (
    <button type="button" className="bg-home" title="Retour à l’accueil" onClick={onHome}>
      Accueil
    </button>
  );
}

type FigureViewProps = { figure: HeaderFigure; onAction: (action: ViewAction) => void };

function FigureView({ figure, onAction }: FigureViewProps): ReactElement {
  const { action } = figure;
  const text = `${figure.label} ${figure.value}`;
  const tone = figure.neutral === true ? ' bg-figure-neutral' : '';
  if (action === undefined) {
    return (
      <span className={`bg-mono bg-figure${tone}`} title={figure.hint}>
        {text}
      </span>
    );
  }
  return (
    <button
      type="button"
      className={`bg-mono bg-figure bg-figure-action${tone}`}
      title={figure.hint}
      onClick={() => onAction(action)}
    >
      {text}
    </button>
  );
}

export function AppHeader({
  header,
  trail,
  slots,
  exporter,
  onAction,
}: AppHeaderProps): ReactElement {
  return (
    <header className="bg-header">
      {slots.onHome !== undefined && <HomeButton onHome={slots.onHome} />}
      {hasContent(slots.leading) && <div className="bg-header-slot">{slots.leading}</div>}
      <TrailNav trail={trail} onAction={onAction} />
      <span className="bg-mono bg-project">{header.stats}</span>
      {header.figures.map((figure) => (
        <FigureView key={figure.label} figure={figure} onAction={onAction} />
      ))}
      <div className="bg-header-spacer" />
      <ExportMenu rootRef={exporter.root} menu={exporter.menu} />
      {hasContent(slots.trailing) && <div className="bg-header-slot">{slots.trailing}</div>}
    </header>
  );
}

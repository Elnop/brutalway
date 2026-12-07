import type {
  ChangeFigure,
  ChangesModel,
  HeaderFigure,
  LayerContext,
} from '#src/features/app/AppTypes.ts';
import { figuresOf } from '#src/features/app/lib/figuresOf.ts';
import { nextAround } from '#src/features/app/lib/nextAround.ts';

function headerFigure(figure: ChangeFigure, selected: string | null): HeaderFigure {
  const target = nextAround(figure.files, selected);
  return {
    label: figure.label,
    value: String(figure.value),
    hint: figure.hint,
    ...(target === undefined ? {} : { action: { type: 'revealFile', file: target } }),
  };
}

export function changeHeader(model: ChangesModel, context: LayerContext): HeaderFigure[] {
  return figuresOf(model)
    .filter((figure) => figure.value > 0)
    .map((figure) => headerFigure(figure, context.state.selected));
}

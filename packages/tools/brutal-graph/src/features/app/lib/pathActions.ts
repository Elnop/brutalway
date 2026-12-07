import type { InfoAction, ViewAction } from '#src/features/app/AppTypes.ts';

export function pathButton(label: string, action: ViewAction): InfoAction {
  return { label, action, primary: false };
}

export function closePath(): InfoAction {
  return pathButton('Fermer', { type: 'target', file: null });
}

export function browsingActions(count: number): InfoAction[] {
  return count > 1
    ? [
        pathButton('précédent', { type: 'pathStep', step: -1 }),
        pathButton('suivant', { type: 'pathStep', step: 1 }),
      ]
    : [];
}

export function closePicking(): InfoAction {
  return pathButton('Fermer', { type: 'pick', open: false });
}

import type { HotState } from '#src/features/app/AppTypes.ts';

export function toggleGroup(
  state: HotState,
  target: { side: 'in' | 'out'; key: string },
  open: boolean,
): HotState {
  const opened = target.side === 'in' ? state.by : state.imp;
  const next = open
    ? [...opened.filter((key) => key !== target.key), target.key]
    : opened.filter((key) => key !== target.key);
  return target.side === 'in' ? { ...state, by: next } : { ...state, imp: next };
}

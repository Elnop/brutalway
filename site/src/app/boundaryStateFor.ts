export function boundaryStateFor(
  state: { failed: boolean; resetKey: string },
  resetKey: string,
): { failed: boolean; resetKey: string } {
  if (resetKey === state.resetKey) return state;
  return { failed: false, resetKey };
}

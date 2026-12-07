const ROUNDING_TOLERANCE = 1;

export function fitText(text: string, visibleWidth: number, fullWidth: number): string {
  if (visibleWidth <= 0 || fullWidth <= visibleWidth + ROUNDING_TOLERANCE) {
    return text;
  }
  const fitting = Math.floor((text.length * visibleWidth) / fullWidth);
  return `${text.slice(0, Math.max(1, fitting - 1))}…`;
}

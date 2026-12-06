import { removeComments } from '#src/features/analysis/lib/removeComments.ts';
import { removeTrailingCommas } from '#src/features/analysis/lib/removeTrailingCommas.ts';

export function stripJsonComments(text: string): string {
  return removeTrailingCommas(removeComments(text));
}

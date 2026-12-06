import { removeComments } from '#src/features/analysis/lib/removeComments.ts';
import { removeTrailingCommas } from '#src/features/analysis/lib/removeTrailingCommas.ts';

const BYTE_ORDER_MARK = /^﻿/u;

export function stripJsonComments(text: string): string {
  return removeTrailingCommas(removeComments(text.replace(BYTE_ORDER_MARK, '')));
}

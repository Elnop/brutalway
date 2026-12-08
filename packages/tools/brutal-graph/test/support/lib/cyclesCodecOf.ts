import type { CyclesState, FindingCodec } from '#src/features/app/AppTypes.ts';
import { cyclesCodec } from '#src/features/app/lib/cyclesCodec.ts';

export function cyclesCodecOf(): FindingCodec<CyclesState> {
  return cyclesCodec();
}

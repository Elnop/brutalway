import type { CyclesState, ViewCodec } from '#src/features/app/AppTypes.ts';
import { cyclesCodec } from '#src/features/app/lib/cyclesCodec.ts';

export function cyclesCodecOf(): ViewCodec<CyclesState> {
  return cyclesCodec();
}

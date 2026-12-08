import type { HotState, FindingCodec } from '#src/features/app/AppTypes.ts';
import { hotCodec } from '#src/features/app/lib/hotCodec.ts';

export function hotCodecOf(): FindingCodec<HotState> {
  return hotCodec();
}

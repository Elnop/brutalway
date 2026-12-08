import { IDLE_STATUS } from '#src/features/app/configs/AppConfig.ts';
import type { ExportEvent, ExportState } from '#src/features/app/AppTypes.ts';

export function exportReducer(state: ExportState, event: ExportEvent): ExportState {
  switch (event.type) {
    case 'toggle':
      return { ...state, open: !state.open, status: IDLE_STATUS };
    case 'close':
      return { ...state, open: false };
    case 'format':
      return { ...state, format: event.format, status: IDLE_STATUS };
    case 'framing':
      return { ...state, framing: event.framing, status: IDLE_STATUS };
    case 'status':
      return { ...state, status: event.status };
    default:
      return state;
  }
}

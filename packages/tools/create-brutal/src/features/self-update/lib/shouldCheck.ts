import { SKIP_SELF_UPDATE_ENV } from '#src/shared/features/self-update/SelfUpdateConfig.ts';
import type { SelfUpdateContext } from '#src/features/self-update/SelfUpdateTypes.ts';
import { sep } from 'node:path';

export function shouldCheck(context: SelfUpdateContext): boolean {
	const skipped = (context.env[SKIP_SELF_UPDATE_ENV] ?? '') !== '';
	const installed = context.runningFrom.split(sep).includes('node_modules');
	return installed && !skipped && !context.argv.includes('--local');
}

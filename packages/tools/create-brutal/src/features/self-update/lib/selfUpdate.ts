import { isNewer } from '#src/features/self-update/lib/isNewer.ts';
import { shouldCheck } from '#src/features/self-update/lib/shouldCheck.ts';
import type {
	SelfUpdateContext,
	SelfUpdateTools,
} from '#src/features/self-update/SelfUpdateTypes.ts';

export async function selfUpdate(
	context: SelfUpdateContext,
	tools: SelfUpdateTools,
): Promise<number | undefined> {
	if (!shouldCheck(context)) return undefined;
	const latest = await tools.fetchLatest();
	if (latest === undefined || !isNewer(latest, context.version)) return undefined;
	tools.announce(`create-brutal ${context.version} is out of date, switching to ${latest}`);
	return tools.relaunch(latest, context.argv);
}

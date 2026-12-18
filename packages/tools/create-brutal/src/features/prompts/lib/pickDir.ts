import { isCancel, log, text } from '@clack/prompts';
import { stopCancelled } from '#src/features/prompts/lib/stopCancelled.ts';
import { validateDir } from '#src/features/prompts/lib/validateDir.ts';

async function askDir(initialValue: string | undefined): Promise<string> {
	const value = await text({
		message: 'Project folder',
		placeholder: 'my-app',
		...(initialValue === undefined ? {} : { initialValue }),
		validate: validateDir,
	});
	return isCancel(value) ? stopCancelled() : value;
}

export async function pickDir(given: string | undefined, yes: boolean): Promise<string> {
	if (given === undefined && !yes) return askDir(undefined);
	const error = validateDir(given);
	if (error === undefined) return given ?? '';
	if (yes) throw new Error(error);
	log.error(error);
	return askDir(given);
}

import { log } from '@clack/prompts';
import { latestVersionClient } from '#src/features/self-update/lib/latestVersionClient.ts';
import { relaunch } from '#src/features/self-update/lib/relaunch.ts';
import { selfUpdate } from '#src/features/self-update/lib/selfUpdate.ts';

export async function runSelfUpdate(argv: string[], version: string): Promise<boolean> {
	const exitCode = await selfUpdate(
		{ argv, env: process.env, runningFrom: import.meta.dirname, version },
		{
			fetchLatest: async () => latestVersionClient(process.env),
			announce: (message) => log.info(message),
			relaunch,
		},
	);
	if (exitCode === undefined) return false;
	process.exitCode = exitCode;
	return true;
}

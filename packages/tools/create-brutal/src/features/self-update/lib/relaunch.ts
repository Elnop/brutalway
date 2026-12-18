import { spawnSync } from 'node:child_process';
import {
	PACKAGE_NAME,
	SKIP_SELF_UPDATE_ENV,
} from '#src/shared/features/self-update/SelfUpdateConfig.ts';

export function relaunch(version: string, argv: string[]): number | undefined {
	const result = spawnSync('npx', ['--yes', `${PACKAGE_NAME}@${version}`, ...argv], {
		env: { ...process.env, [SKIP_SELF_UPDATE_ENV]: '1' },
		shell: process.platform === 'win32',
		stdio: 'inherit',
	});
	return result.error === undefined ? (result.status ?? 1) : undefined;
}

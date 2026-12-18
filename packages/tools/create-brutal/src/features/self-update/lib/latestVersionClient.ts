import {
	DEFAULT_REGISTRY,
	LOOKUP_TIMEOUT_MS,
	PACKAGE_NAME,
} from '#src/shared/features/self-update/SelfUpdateConfig.ts';
import { isRecord } from '#src/shared/features/is-record/isRecord.ts';

type Fetcher = (url: string, init: { signal: AbortSignal }) => Promise<Response>;

export async function latestVersionClient(
	env: Record<string, string | undefined>,
	fetcher: Fetcher = fetch,
): Promise<string | undefined> {
	const registry =
		(env['npm_config_registry'] ?? '') === '' ? DEFAULT_REGISTRY : env['npm_config_registry'];
	const url = `${registry?.replace(/\/+$/u, '')}/${PACKAGE_NAME}/latest`;
	try {
		const response = await fetcher(url, { signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS) });
		if (!response.ok) return undefined;
		const body: unknown = await response.json();
		const version = isRecord(body) ? body['version'] : undefined;
		return typeof version === 'string' ? version : undefined;
	} catch {
		return undefined;
	}
}

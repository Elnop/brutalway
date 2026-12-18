function parts(version: string): number[] | undefined {
	const match = /^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/u.exec(version);
	return match === null ? undefined : match.slice(1).map(Number);
}

export function isNewer(candidate: string, current: string): boolean {
	const next = parts(candidate);
	const now = parts(current);
	if (next === undefined || now === undefined) return false;
	const index = next.findIndex((value, position) => value !== now[position]);
	return index !== -1 && (next[index] ?? 0) > (now[index] ?? 0);
}

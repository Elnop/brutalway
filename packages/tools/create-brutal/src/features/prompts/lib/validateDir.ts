import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const PROJECT_NAME = /^[a-z0-9][a-z0-9._-]*$/u;

export function validateDir(value: string | undefined): string | undefined {
	if (value === undefined || value === '') return 'Give a folder name.';
	if (!PROJECT_NAME.test(basename(resolve(value)))) {
		return 'Use lowercase letters, digits, dots, dashes and underscores.';
	}
	if (!existsSync(value)) return undefined;
	if (!statSync(value).isDirectory()) return `${value} is a file, not a folder.`;
	return readdirSync(value).length > 0 ? `${value} is not empty.` : undefined;
}

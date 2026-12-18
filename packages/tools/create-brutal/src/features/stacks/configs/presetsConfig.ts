import type { Answers, StackPresets } from '#src/shared/features/stack/StackTypes.ts';

const SHARED_TOOLING = { 'unit-tests': true, 'claude-hook': true, ci: true };

const FRONTEND_RECOMMENDED: Answers = {
	level: 'brutal',
	example: true,
	zustand: true,
	'dark-theme': false,
	'server-state': false,
	forms: false,
	i18n: 'en',
	'react-compiler': false,
	analytics: 'none',
	...SHARED_TOOLING,
	'component-tests': true,
	coverage: false,
};

const FRONTEND_MINIMAL: Answers = {
	level: 'brutal',
	example: false,
	zustand: false,
	'dark-theme': false,
	'server-state': false,
	forms: false,
	i18n: 'none',
	'react-compiler': false,
	analytics: 'none',
	...SHARED_TOOLING,
	'component-tests': false,
	coverage: false,
};

const FRONTEND_COMPLETE: Answers = {
	level: 'brutal',
	example: true,
	zustand: true,
	'dark-theme': true,
	'server-state': true,
	forms: true,
	i18n: 'en-fr',
	'react-compiler': true,
	analytics: 'posthog',
	...SHARED_TOOLING,
	'component-tests': true,
	coverage: true,
};

const WEB_RECOMMENDED: Answers = {
	...FRONTEND_RECOMMENDED,
	styling: 'css',
	ui: 'none',
	e2e: true,
};

const WEB_MINIMAL: Answers = { ...FRONTEND_MINIMAL, styling: 'css', ui: 'none', e2e: false };

const WEB_COMPLETE: Answers = {
	...FRONTEND_COMPLETE,
	styling: 'tailwind',
	ui: 'shadcn',
	e2e: true,
};

export const PRESETS = {
	vite: { recommended: WEB_RECOMMENDED, minimal: WEB_MINIMAL, complete: WEB_COMPLETE },
	next: { recommended: WEB_RECOMMENDED, minimal: WEB_MINIMAL, complete: WEB_COMPLETE },
	'react-native': {
		recommended: { ...FRONTEND_RECOMMENDED, 'expo-go': false },
		minimal: { ...FRONTEND_MINIMAL, 'expo-go': false },
		complete: { ...FRONTEND_COMPLETE, 'expo-go': true },
	},
	fastify: {
		recommended: {
			level: 'brutal',
			example: true,
			swagger: true,
			database: true,
			...SHARED_TOOLING,
		},
		minimal: {
			level: 'brutal',
			example: false,
			swagger: false,
			database: false,
			...SHARED_TOOLING,
		},
		complete: { level: 'brutal', example: true, swagger: true, database: true, ...SHARED_TOOLING },
	},
	package: {
		recommended: { level: 'brutal', example: true, bin: true, release: true, ...SHARED_TOOLING },
		minimal: { level: 'brutal', example: false, bin: false, release: true, ...SHARED_TOOLING },
		complete: { level: 'brutal', example: true, bin: true, release: true, ...SHARED_TOOLING },
	},
} satisfies Record<string, StackPresets>;

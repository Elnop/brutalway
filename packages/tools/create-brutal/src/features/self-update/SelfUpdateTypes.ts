export type SelfUpdateContext = {
	argv: string[];
	env: Record<string, string | undefined>;
	runningFrom: string;
	version: string;
};

export type SelfUpdateTools = {
	fetchLatest: () => Promise<string | undefined>;
	announce: (message: string) => void;
	relaunch: (version: string, argv: string[]) => number | undefined;
};

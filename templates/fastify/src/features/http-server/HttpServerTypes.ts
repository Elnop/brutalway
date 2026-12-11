import type { Env } from '#src/shared/features/env/EnvTypes.ts';

export type HttpServerOptions = Pick<Env, 'logLevel'>;

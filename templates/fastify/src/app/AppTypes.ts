import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import type { Database } from '#src/features/database/DatabaseTypes.ts';
import type { HttpServerOptions } from '#src/features/http-server/HttpServerTypes.ts';

export type BuildAppOptions = HttpServerOptions & { databasePath: string };

export type FeatureRoutes = (database: Database) => FastifyPluginAsyncZod;

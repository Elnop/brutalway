import type { ComparisonContext, Route } from '#src/features/cli/CliTypes.ts';
import { comparisonOfSource } from '#src/features/cli/lib/comparisonOfSource.ts';
import { isSafeRef } from '#src/shared/graph-format/lib/isSafeRef.ts';
import { jsonReply } from '#src/features/cli/lib/jsonReply.ts';
import { parseSource } from '#src/shared/graph-format/lib/parseSource.ts';
import { readCommits } from '#src/features/cli/lib/readCommits.ts';
import { recordOfQuery } from '#src/features/cli/lib/recordOfQuery.ts';
import { sameOriginOnly } from '#src/features/cli/lib/sameOriginOnly.ts';

function compareRoute(context: ComparisonContext): Route {
  return async (_request, response, url) => {
    const { source, ignored } = parseSource(recordOfQuery(url.searchParams));
    if (ignored.length > 0) {
      jsonReply(response, 400, { error: `Paramètres invalides : ${ignored.join(', ')}` });
      return;
    }
    const compared = await comparisonOfSource(context, source);
    jsonReply(response, 'error' in compared ? 400 : 200, compared);
  };
}

function commitsRoute(context: ComparisonContext): Route {
  return async (_request, response, url) => {
    const from = url.searchParams.get('from');
    if (from !== null && !isSafeRef(from)) {
      jsonReply(response, 400, { error: `Paramètre invalide : from=${from}` });
      return;
    }
    const commits = await readCommits(context.root, from);
    jsonReply(response, 'error' in commits ? 400 : 200, commits);
  };
}

export function comparisonRoutes(context: ComparisonContext | undefined): Record<string, Route> {
  const available = context !== undefined;
  return {
    '/capabilities': sameOriginOnly(async (_request, response) => {
      jsonReply(response, 200, { comparison: available });
    }),
    ...(available
      ? {
          '/compare': sameOriginOnly(compareRoute(context)),
          '/commits': sameOriginOnly(commitsRoute(context)),
        }
      : {}),
  };
}

import type { Context } from '@oxlint/plugins';
import { exportsSpreadDouble } from '#src/features/mocked-source-uses-double/lib/exportsSpreadDouble.ts';
import { factoryReturnsDouble } from '#src/features/mocked-source-uses-double/lib/factoryReturnsDouble.ts';
import { loadedDoublePath } from '#src/features/mocked-source-uses-double/lib/loadedDoublePath.ts';
import { specifierOf } from '#src/features/mocked-source-uses-double/lib/specifierOf.ts';
import type { MockCall } from '#src/shared/features/mock-calls/mockCallTypes.ts';
import { srcPathOf } from '#src/features/mocked-source-uses-double/lib/srcPathOf.ts';

export function reportMockCall(
  context: Context,
  imports: Map<string, string | undefined>,
  { call, object, method }: MockCall,
): void {
  const [first, second] = call.arguments;
  const specifier = first === undefined ? undefined : specifierOf(first);
  if (specifier === undefined) {
    context.report({ node: call, messageId: 'nonLiteralSpecifier' });
    return;
  }
  const path = srcPathOf(specifier, context.filename);
  if (path === undefined) return;
  if (object === 'mock') {
    if (!exportsSpreadDouble(second, path, imports)) {
      context.report({ node: call, messageId: 'nodeExports', data: { path } });
    }
    return;
  }
  const directDouble = method === 'setMock' && loadedDoublePath(second) === path;
  if (!directDouble && !factoryReturnsDouble(second, path)) {
    context.report({ node: call, messageId: 'notDouble', data: { path } });
  }
}

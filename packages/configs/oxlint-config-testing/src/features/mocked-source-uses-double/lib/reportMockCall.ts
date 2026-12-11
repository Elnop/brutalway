import type { Context } from '@oxlint/plugins';
import { exportsSpreadDouble } from '#src/features/mocked-source-uses-double/lib/exportsSpreadDouble.ts';
import { returnsDouble } from '#src/features/mocked-source-uses-double/lib/returnsDouble.ts';
import { specifierOf } from '#src/features/mocked-source-uses-double/lib/specifierOf.ts';
import type { MockCall, MockObject } from '#src/shared/features/mock-calls/mockCallTypes.ts';
import { srcPathOf } from '#src/shared/features/src-path/lib/srcPathOf.ts';

function notDoubleId(object: MockObject): 'notDoubleJest' | 'notDouble' {
  return object === 'jest' ? 'notDoubleJest' : 'notDouble';
}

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
  if (!returnsDouble(method, second, path)) {
    context.report({ node: call, messageId: notDoubleId(object), data: { path } });
  }
}

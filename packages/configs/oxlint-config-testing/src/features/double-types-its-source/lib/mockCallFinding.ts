import type { ESTree } from '@oxlint/plugins';
import type {
  Finding,
  RunnerImports,
} from '#src/features/double-types-its-source/doubleFindingTypes.ts';
import { runnerOfMockCall } from '#src/features/double-types-its-source/lib/runnerOfMockCall.ts';

export function mockCallFinding(
  call: ESTree.CallExpression,
  runners: RunnerImports,
): Finding | undefined {
  const runner = runnerOfMockCall(call, runners.known);
  if (runner === undefined) return undefined;
  const data = { runner: runner.name };
  if (!runner.plain || !runners.bound.has(runner.name)) {
    return { node: call, messageId: 'runnerNotImported', data };
  }
  if (call.typeArguments?.params.length !== 1) {
    return { node: call, messageId: 'untypedMockFunction', data };
  }
  if (call.arguments.length === 1) return undefined;
  return { node: call, messageId: 'mockWithoutImplementation', data };
}

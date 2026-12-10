import { packageManagerOf } from '#src/shared/features/stack/lib/packageManagerOf.ts';
import type { Answers } from '#src/shared/features/stack/StackTypes.ts';

export function commandsOf(answers: Answers, withE2e: boolean): string[][] {
  const manager = packageManagerOf(answers);
  return [
    [manager, 'run', 'check'],
    ...(answers['unit-tests'] === false ? [] : [[manager, 'test']]),
    ...(withE2e && answers['e2e'] ? [[manager, 'run', 'e2e']] : []),
  ];
}

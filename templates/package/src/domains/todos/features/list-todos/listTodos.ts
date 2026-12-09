import { readTodos } from '#src/domains/todos/shared/features/todos/todosFile.ts';
import type { Todo } from '#src/domains/todos/shared/features/todos/TodosTypes.ts';

export type { Todo };

export function listTodos(file: string): Todo[] {
  return readTodos(file);
}

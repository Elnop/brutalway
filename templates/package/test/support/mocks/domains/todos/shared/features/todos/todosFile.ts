import type * as Real from '#src/domains/todos/shared/features/todos/todosFile.ts';
import type { Todo } from '#src/shared/features/todos/TodosTypes.ts';

const stored = new Map<string, Todo[]>();

export function readTodos(file: string): Todo[] {
  return stored.get(file) ?? [];
}

export function writeTodos(file: string, todos: Todo[]): void {
  stored.set(file, todos);
}

readTodos satisfies typeof Real.readTodos;
writeTodos satisfies typeof Real.writeTodos;

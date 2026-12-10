import type { TodoListService } from '#src/domains/todos/features/todo-list/TodoListTypes.ts';
import type { TodoStatsService } from '#src/domains/todos/features/todo-stats/TodoStatsTypes.ts';
import type {
  Todo,
  TodoFilter,
  TodoPatch,
} from '#src/domains/todos/shared/features/todos/TodosTypes.ts';

function patched(todo: Todo, patch: TodoPatch): Todo {
  return {
    id: todo.id,
    title: patch.title ?? todo.title,
    completed: patch.completed ?? todo.completed,
  };
}

function matchesFilter(todo: Todo, filter: TodoFilter): boolean {
  return filter === 'all' || todo.completed === (filter === 'completed');
}

function removeCompleted(todos: Map<number, Todo>): { deleted: number } {
  const completed = [...todos.values()].filter((todo) => todo.completed);
  for (const todo of completed) todos.delete(todo.id);
  return { deleted: completed.length };
}

export function fakeTodoListService(initial: Todo[] = []): TodoListService {
  const todos = new Map(initial.map((todo) => [todo.id, todo]));
  let lastId = Math.max(0, ...todos.keys());
  return {
    list: (filter) => [...todos.values()].filter((todo) => matchesFilter(todo, filter)),
    create: ({ title }) => {
      lastId += 1;
      const todo = { id: lastId, title, completed: false };
      todos.set(lastId, todo);
      return todo;
    },
    update: (id, patch) => {
      const found = todos.get(id);
      if (found === undefined) return null;
      const updated = patched(found, patch);
      todos.set(id, updated);
      return updated;
    },
    remove: (id) => {
      const found = todos.get(id) ?? null;
      return todos.delete(id) ? found : null;
    },
    clearCompleted: () => removeCompleted(todos),
  };
}

export function fakeTodoStatsService(
  stats: ReturnType<TodoStatsService['stats']> = { total: 0, completed: 0, remaining: 0 },
): TodoStatsService {
  return { stats: () => stats };
}

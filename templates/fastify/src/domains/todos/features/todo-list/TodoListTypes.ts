import type {
  Todo,
  TodoDraft,
  TodoFilter,
  TodoPatch,
} from '#src/domains/todos/shared/features/todos/TodosTypes.ts';

export type TodoListService = {
  list: (filter: TodoFilter) => Todo[];
  create: (draft: TodoDraft) => Todo;
  update: (id: number, patch: TodoPatch) => Todo | null;
  remove: (id: number) => Todo | null;
  clearCompleted: () => { deleted: number };
};

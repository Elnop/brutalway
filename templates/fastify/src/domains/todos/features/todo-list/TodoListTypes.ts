import type { createTodoListService } from '#src/domains/todos/features/todo-list/todoListService.ts';

export type TodoListService = ReturnType<typeof createTodoListService>;

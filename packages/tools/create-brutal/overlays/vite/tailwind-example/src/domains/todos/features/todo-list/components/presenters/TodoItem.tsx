import { useState } from 'react';
import { Actions } from '@/domains/todos/features/todo-list/components/presenters/Actions.tsx';
import { ItemCheck } from '@/domains/todos/features/todo-list/components/presenters/ItemCheck.tsx';
import { TodoEditor } from '@/domains/todos/features/todo-list/features/todo-editor/TodoEditor.tsx';
import type { Todo } from '@/domains/todos/shared/features/todos/TodosTypes.ts';

type TodoItemProps = {
  todo: Todo;
  onToggle: (id: Todo['id']) => void;
  onRename: (id: Todo['id'], title: string) => void;
  onRemove: (id: Todo['id']) => void;
};

export function TodoItem({ todo, onToggle, onRename, onRemove }: TodoItemProps) {
  const [editing, setEditing] = useState(false);

  function save(title: string) {
    onRename(todo.id, title);
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="flex flex-wrap items-center gap-2 panel px-3 py-[0.6rem]">
        <TodoEditor title={todo.title} onSave={save} onCancel={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-2 panel px-3 py-[0.6rem]">
      <ItemCheck todo={todo} onToggle={onToggle} />
      <Actions todo={todo} onEdit={() => setEditing(true)} onRemove={onRemove} />
    </li>
  );
}

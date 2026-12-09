import { useState } from 'react';
import { Actions } from '@/domains/todos/features/todo-list/components/presenters/Actions.tsx';
import { ItemCheck } from '@/domains/todos/features/todo-list/components/presenters/ItemCheck.tsx';
import { TodoEditor } from '@/domains/todos/features/todo-list/features/todo-editor/TodoEditor.tsx';
import type { Todo } from '@/domains/todos/shared/features/todos/TodosTypes.ts';
import styles from '@/domains/todos/features/todo-list/components/presenters/TodoItem.module.css';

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
      <li className={styles.item}>
        <TodoEditor title={todo.title} onSave={save} onCancel={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className={styles.item}>
      <ItemCheck todo={todo} onToggle={onToggle} />
      <Actions todo={todo} onEdit={() => setEditing(true)} onRemove={onRemove} />
    </li>
  );
}

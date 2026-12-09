import styles from '@/domains/todos/features/todo-list/components/presenters/ItemCheck.module.css';
import type { Todo } from '@/domains/todos/shared/features/todos/TodosTypes.ts';

type TodoItemCheckProps = {
  todo: Todo;
  onToggle: (id: Todo['id']) => void;
};

export function ItemCheck({ todo, onToggle }: TodoItemCheckProps) {
  return (
    <label className={todo.completed ? `${styles.check} ${styles.done}` : styles.check}>
      <input type="checkbox" checked={todo.completed} onChange={() => onToggle(todo.id)} />
      <span>{todo.title}</span>
    </label>
  );
}

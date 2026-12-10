'use client';

import { useTranslation } from 'react-i18next';
import { TodoFilters } from '@/domains/todos/features/todo-list/components/presenters/TodoFilters.tsx';
import { TodoInput } from '@/domains/todos/features/todo-list/components/presenters/TodoInput.tsx';
import { TodoItems } from '@/domains/todos/features/todo-list/components/presenters/TodoItems.tsx';
import { useTodoList } from '@/domains/todos/features/todo-list/useTodoList.ts';
import styles from '@/domains/todos/features/todo-list/components/TodoListLayout.module.css';

export function TodoListLayout() {
  const { t } = useTranslation('todoList');
  const list = useTodoList();
  return (
    <section className={styles.list} aria-labelledby="todo-list-title">
      <h2 id="todo-list-title">{t('title')}</h2>
      <TodoInput onAdd={list.add} />
      <TodoFilters filter={list.filter} onChange={list.setFilter} />
      <TodoItems
        todos={list.todos}
        onToggle={list.toggle}
        onRename={list.rename}
        onRemove={list.remove}
      />
    </section>
  );
}

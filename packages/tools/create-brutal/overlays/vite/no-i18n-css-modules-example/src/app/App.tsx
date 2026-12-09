import { TodoListLayout } from '@/domains/todos/features/todo-list/components/TodoListLayout.tsx';
import { StatsContainer } from '@/domains/todos/features/todo-stats/components/StatsContainer.tsx';
import styles from '@/app/App.module.css';

export function App() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Todos</h1>
        <p>template-vite · brutalway</p>
      </header>
      <main className={styles.body}>
        <TodoListLayout />
        <StatsContainer />
      </main>
    </div>
  );
}

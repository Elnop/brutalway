import { TodoListLayout } from '@/domains/todos/features/todo-list/components/TodoListLayout.tsx';
import { StatsContainer } from '@/domains/todos/features/todo-stats/components/StatsContainer.tsx';

export function App() {
  return (
    <div className="page">
      <header className="page-header">
        <h1>Todos</h1>
        <p>template-vite · brutalway</p>
      </header>
      <main className="page-body">
        <TodoListLayout />
        <StatsContainer />
      </main>
    </div>
  );
}

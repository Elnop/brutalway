import { useTranslation } from 'react-i18next';
import { ErrorText } from '@/domains/todos/features/todo-list/shared/features/error/ErrorText.tsx';
import { TextInput } from '@/domains/todos/features/todo-list/shared/features/input/TextInput.tsx';
import { useTitle } from '@/domains/todos/features/todo-list/shared/features/form/useTitle.ts';

type TodoInputProps = {
  onAdd: (title: string) => void;
};

export function TodoInput({ onAdd }: TodoInputProps) {
  const { t } = useTranslation('todoList');
  const { field, error, submit } = useTitle({
    initialTitle: '',
    clearOnSubmit: true,
    onSubmit: onAdd,
  });

  return (
    <form className="mb-5 flex flex-wrap gap-3" onSubmit={submit}>
      <TextInput
        id="new-todo"
        className="min-w-0 flex-1 border-3 border-ink bg-paper px-3 py-[0.55rem] text-ink"
        label={t('newTask')}
        error={error}
        placeholder={t('placeholder')}
        autoComplete="off"
        {...field}
      />
      <button type="submit" className="button bg-yellow px-[1.1rem] py-[0.55rem] text-on-accent">
        {t('add')}
      </button>
      <ErrorText id="new-todo" error={error} />
    </form>
  );
}

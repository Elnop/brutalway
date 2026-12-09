import { useTranslation } from 'react-i18next';
import { Button } from '@third-party/shadcn/button';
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
        className="h-auto flex-1 bg-paper py-[0.55rem] text-base text-ink"
        label={t('newTask')}
        error={error}
        placeholder={t('placeholder')}
        autoComplete="off"
        {...field}
      />
      <Button type="submit" className="h-auto">
        {t('add')}
      </Button>
      <ErrorText id="new-todo" error={error} />
    </form>
  );
}

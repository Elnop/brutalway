import { useTranslation } from 'react-i18next';
import { TitleError } from '@/domains/todos/features/todo-list/shared/features/title-error/TitleError.tsx';
import { TitleInput } from '@/domains/todos/features/todo-list/shared/features/title-input/TitleInput.tsx';
import { useTitleForm } from '@/domains/todos/features/todo-list/shared/features/title-form/useTitleForm.ts';
import styles from '@/domains/todos/features/todo-list/components/presenters/TodoInput.module.css';

type TodoInputProps = {
  onAdd: (title: string) => void;
};

export function TodoInput({ onAdd }: TodoInputProps) {
  const { t } = useTranslation('todoList');
  const { field, error, submit } = useTitleForm({
    initialTitle: '',
    clearOnSubmit: true,
    onSubmit: onAdd,
  });

  return (
    <form className={styles.form} onSubmit={submit}>
      <TitleInput
        id="new-todo"
        label={t('newTask')}
        error={error}
        placeholder={t('placeholder')}
        autoComplete="off"
        {...field}
      />
      <button type="submit" className="button button-yellow">
        {t('add')}
      </button>
      <TitleError id="new-todo" error={error} />
    </form>
  );
}

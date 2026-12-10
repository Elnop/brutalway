import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { TitleError } from '@/domains/todos/features/todo-list/shared/features/title-error/TitleError.tsx';
import { TitleInput } from '@/domains/todos/features/todo-list/shared/features/title-input/TitleInput.tsx';
import { useTitleForm } from '@/domains/todos/features/todo-list/shared/features/title-form/useTitleForm.ts';
import { Button } from '@/domains/todos/shared/features/button/Button.tsx';
import { THEME } from '@/shared/features/theme/ThemeConfig.ts';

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
    <View style={styles.form}>
      <TitleInput
        label={t('newTask')}
        error={error}
        placeholder={t('placeholder')}
        autoComplete="off"
        {...field}
      />
      <Button label={t('add')} tone="yellow" onPress={submit} />
      <TitleError error={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: THEME.spacing.m,
    marginBottom: THEME.spacing.l,
  },
});

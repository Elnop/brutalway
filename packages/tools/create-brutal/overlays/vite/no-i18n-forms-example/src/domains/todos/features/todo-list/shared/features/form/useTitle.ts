import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { SubmitEvent } from 'react';
import { DraftSchema } from '@/domains/todos/shared/features/todos/TodosSchemas.ts';

type TitleOptions = {
  initialTitle: string;
  clearOnSubmit: boolean;
  onSubmit: (title: string) => void;
};

export function useTitle({ initialTitle, clearOnSubmit, onSubmit }: TitleOptions) {
  const form = useForm({
    resolver: zodResolver(DraftSchema),
    defaultValues: { title: initialTitle },
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    form
      .handleSubmit(({ title }) => {
        onSubmit(title);
        if (clearOnSubmit) form.reset({ title: '' });
      })(event)
      .catch(reportError);
  }

  return {
    field: form.register('title'),
    error: form.formState.errors.title?.message,
    submit,
  };
}

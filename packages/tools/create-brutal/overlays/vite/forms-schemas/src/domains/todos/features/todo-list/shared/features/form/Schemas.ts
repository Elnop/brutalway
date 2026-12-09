import { z } from 'zod';
import { cleanTitle } from '@/domains/todos/shared/features/todos/lib/cleanTitle.ts';
import { TITLE_ERRORS } from '@/domains/todos/shared/features/todos/TodosConfig.ts';

export const DraftSchema = z.object({
  title: z
    .string()
    .transform(cleanTitle)
    .pipe(z.string().min(1, TITLE_ERRORS[0]).max(200, TITLE_ERRORS[1])),
});

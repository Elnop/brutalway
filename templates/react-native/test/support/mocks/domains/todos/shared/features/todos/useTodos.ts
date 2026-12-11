import { jest } from '@jest/globals';
import type * as Real from '@/domains/todos/shared/features/todos/useTodos.ts';

export const useTodos = jest.fn<typeof Real.useTodos>();

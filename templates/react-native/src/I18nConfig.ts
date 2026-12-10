import type { InitOptions } from 'i18next';
import app from '@/app/locales/en/app.json';
import todoList from '@/domains/todos/features/todo-list/locales/en/todoList.json';
import todoStats from '@/domains/todos/features/todo-stats/locales/en/todoStats.json';

export const I18N_OPTIONS: InitOptions = {
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'app',
  resources: {
    en: { app, todoList, todoStats },
  },
  interpolation: { escapeValue: false },
  initAsync: false,
};

import { jest } from '@jest/globals';
import { createInstance } from 'i18next';
import { setI18n } from 'react-i18next';
import app from '@/app/locales/en/app.json';
import todoList from '@/domains/todos/features/todo-list/locales/en/todoList.json';
import todoStats from '@/domains/todos/features/todo-stats/locales/en/todoStats.json';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

const i18n = createInstance({
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'app',
  resources: { en: { app, todoList, todoStats } },
  interpolation: { escapeValue: false },
  initAsync: false,
});
void i18n.init();
setI18n(i18n);

import type { StackChange } from '#src/shared/features/stack/StackTypes.ts';

const FRENCH_IMPORTS = [
  "import frApp from '@/app/locales/fr/app.json';",
  "import frTodoList from '@/domains/todos/features/todo-list/locales/fr/todoList.json';",
  "import frTodoStats from '@/domains/todos/features/todo-stats/locales/fr/todoStats.json';",
];

function exampleLocales(i18nConfig: string): StackChange {
  return {
    when: { i18n: 'en-fr', example: true },
    overlay: 'i18n-example',
    edits: [
      {
        file: i18nConfig,
        after: TODO_STATS_IMPORT,
        insert: `${FRENCH_IMPORTS.join('\n')}\n`,
      },
      {
        file: i18nConfig,
        replace: 'fr: FRENCH,',
        with: 'fr: { app: frApp, todoList: frTodoList, todoStats: frTodoStats },',
      },
    ],
  };
}

function skeletonLocales(i18nConfig: string): StackChange {
  return {
    when: { i18n: 'en-fr', example: false },
    overlay: 'i18n-skeleton',
    edits: [
      {
        file: i18nConfig,
        after: "import app from '@/app/locales/en/app.json';\n",
        insert: "import frApp from '@/app/locales/fr/app.json';\n",
      },
      { file: i18nConfig, replace: 'fr: FRENCH,', with: 'fr: { app: frApp },' },
    ],
  };
}

const TODO_STATS_IMPORT =
  "import todoStats from '@/domains/todos/features/todo-stats/locales/en/todoStats.json';\n";

export function frontendI18nLocales(i18nConfig: string): StackChange[] {
  return [exampleLocales(i18nConfig), skeletonLocales(i18nConfig)];
}

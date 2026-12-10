import type { StackChange } from '#src/shared/features/stack/StackTypes.ts';

const TODOS = 'src/domains/todos/shared/features/todos';
const TODOS_LIB = `${TODOS}/lib`;

function mirrorOf(path: string): string {
  return path.replace(/^src\//u, 'test/unit/');
}
const TITLE_FORM = 'src/domains/todos/features/todo-list/shared/features/title-form';

type Variant = Pick<StackChange, 'when'> & { folder: string; importers: string[] };

const VARIANTS: Variant[] = [
  {
    when: { forms: true, example: true, 'server-state': true },
    folder: TODOS,
    importers: [`${TODOS}/TodosSchemas.ts`],
  },
  {
    when: { forms: false, example: true, 'server-state': true },
    folder: TITLE_FORM,
    importers: [`${TITLE_FORM}/useTitleForm.ts`],
  },
];

function moveNormalizeTitle({ when, folder, importers }: Variant, docs: string[]): StackChange {
  const sourceEdits = [...importers, `${mirrorOf(folder)}/normalizeTitle.test.ts`].map((file) => ({
    file,
    replace: "'@/domains/todos/shared/features/todos/lib/normalizeTitle.ts'",
    with: `'${folder.replace(/^src\//u, '@/')}/normalizeTitle.ts'`,
  }));
  const docEdits = docs.map((file) => ({
    file,
    replace: `${TODOS_LIB.replace(/^src\//u, '')}/normalizeTitle`,
    with: `${folder.replace(/^src\//u, '')}/normalizeTitle`,
    all: true,
  }));
  return {
    when,
    move: { [`${TODOS_LIB}/normalizeTitle.ts`]: `${folder}/normalizeTitle.ts` },
    edits: [...sourceEdits, ...docEdits],
  };
}

export function normalizeTitleChanges(docs: string[]): StackChange[] {
  return VARIANTS.map((variant) => moveNormalizeTitle(variant, docs));
}

# Getting started

In this tutorial you create a front end with template-vite, add a small feature to it, and break four rules on the way to see what the checks answer. It takes about fifteen minutes. You need Node 26.

## Create the project

```sh
npm create brutal@latest my-app -- --stack vite --yes
cd my-app
npx playwright install --only-shell chromium
npm run dev
```

`--yes` keeps every default: the todo list example, plain CSS, the tests, the Claude Code hook and CI. The last command serves the todo list at `http://localhost:5173`. Add a few tasks and check some of them.

Stop the dev server and run the checks:

```sh
npm run check
```

Everything passes. That is true for any combination of options the CLI offers, listed in the [options of template-vite](../templates/vite/docs/reference/options.md).

## The goal

The stats bar under the list shows how many tasks are left and how many are done. You are going to add a third chip with the share of done tasks, like `67% done`.

The bar is the `todo-stats` feature:

```
src/domains/todos/features/todo-stats/
  components/
    TodoStats.tsx            the presenter: it only gets props
    TodoStatsContainer.tsx   the orchestrator: it reads the store
  locales/en/todoStats.json
  todo-stats.css
```

Its tests sit in `test/unit/`, at the same path: `test/unit/domains/todos/features/todo-stats/components/TodoStats.test.tsx` tests the presenter. A test that drives one entry with its real direct imports goes in `test/integration/`, and a fake of a `src/` module is a double in `test/support/mocks/`, at the path of its source: [the rules](reference/rules.md) say what each folder may import and the [upgrade guide](guides/upgrade.md#dependency-cruiser-config-0170-check-tree-0200-and-oxlint-config-testing-010-test-folders) walks through the statuses.

## A hook in its own folder

The percentage needs a hook. Hooks go in `hooks/`, so create `src/domains/todos/features/todo-stats/hooks/useTodoProgress.ts`:

```ts
import { selectCompletedCount } from '@/domains/todos/shared/features/todos/lib/todosSelectors.ts';
import { useTodos } from '@/domains/todos/shared/features/todos/useTodos.ts';

export function useTodoProgress() {
  const total = useTodos((state) => state.todos.length);
  const completed = useTodos(selectCompletedCount);
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}
```

Run the tree check:

```sh
npm run tree
```

```
src/domains/todos/features/todo-stats/hooks holds a single child: move it up one level and delete the folder
```

A kind folder only exists once it holds two files. With one hook, the file stays at the root of the feature:

```sh
mv src/domains/todos/features/todo-stats/hooks/useTodoProgress.ts src/domains/todos/features/todo-stats/
rmdir src/domains/todos/features/todo-stats/hooks
```

Before and after the move, inside `src/domains/todos/features/`:

```
todo-stats/                       todo-stats/
  components/                       components/
    TodoStats.tsx                     TodoStats.tsx
    TodoStatsContainer.tsx            TodoStatsContainer.tsx
  hooks/                            locales/en/todoStats.json
    useTodoProgress.ts              useTodoProgress.ts
  locales/en/todoStats.json         todo-stats.css
  todo-stats.css
```

## Borrowing from another feature

The `todo-list` feature already has a `useTodoList` hook that returns the tasks. It is tempting to count them from there. Import it at the top of `useTodoProgress.ts`:

```ts
import { useTodoList } from '@/domains/todos/features/todo-list/useTodoList.ts';
```

and use it on the first line of the hook:

```ts
const total = useTodoList().todos.length;
```

```sh
npm run deps
```

```
error no-cross-feature: src/domains/todos/features/todo-stats/useTodoProgress.ts → src/domains/todos/features/todo-list/useTodoList.ts
  A feature never imports another feature, and a member of a domain
  (features/<m>/ in a domain) is a feature: it imports no other member, no
  feature and no member of another domain. Move what they share down to a
  shared feature in src/shared/features/, or into the shared/features/ of
  their domain, named after its concept.
```

Two features never import each other, so that deleting one never breaks the other. What they share lives one layer down, in the `shared/features/todos/` of their domain, which is where the first version read the tasks. Put it back.

```mermaid
flowchart LR
  stats["todo-stats/useTodoProgress.ts"] -. no-cross-feature .-x list["todo-list/useTodoList.ts"]
  stats --> todos["src/domains/todos/shared/features/todos/useTodos.ts"]
  list --> todos
```

## Text in the component

Pass the value from the orchestrator to the presenter. In `TodoStatsContainer.tsx`:

```tsx
import { useTodoProgress } from '@/domains/todos/features/todo-stats/useTodoProgress.ts';
```

```tsx
const progress = useTodoProgress();
return <TodoStats remaining={remaining} completed={completed} progress={progress} onClearCompleted={todosActions.clearCompleted} />;
```

In `TodoStats.tsx`, add `progress: number` to `TodoStatsProps`, take it in the parameters, and show it before the button:

```tsx
<p className="todo-stats-chip">{progress}% done</p>
```

```sh
npm run lint
```

```
error i18next(no-literal-string): disallow literal string: <p className="todo-stats-chip">{progress}% done</p>
```

Every text a user reads goes through i18next, even in a project with one language. Add the message to `src/domains/todos/features/todo-stats/locales/en/todoStats.json`:

```json
"progress": "{{percent}}% done"
```

and use it:

```tsx
<p className="todo-stats-chip">{t('progress', { percent: progress })}</p>
```

If you write `t('progres')` or forget `percent`, `tsc` fails: the keys and their variables are typed.

## The test that no longer compiles

```sh
npm run check
```

```
test/unit/domains/todos/features/todo-stats/components/TodoStats.test.tsx(9,8): error TS2741: Property 'progress' is missing in type '{ remaining: number; completed: number; onClearCompleted: Mock<() => void>; }' but required in type 'TodoStatsProps'.
```

The presenter test renders `TodoStats` with its old props. Give it `progress={67}` in the first test and `progress={0}` in the second, and check the new chip in the first one:

```tsx
await expect.element(screen.getByText('67% done')).toBeVisible();
```

```sh
npm run check
npm test
```

Both pass. Run `npm run dev` again to see the chip.

## With Claude Code

Ask Claude Code for the same feature in a fresh project. The hook installed by the template runs Oxlint on each file the agent edits, and check-repo, check-doc-links and check-tree on each file it creates, then sends the errors back to it. The agent gets the messages you just read and fixes them before going further, without you pasting anything.

## Next

- [Guides](guides/README.md): the checks in an existing project, the Claude Code hook
- [Common rules](reference/rules.md): every rule, its tool and its message
- [Concepts](concepts/README.md): why the conventions are checked by tools
- [template-vite](../templates/vite/README.md): the commands, the layout and the checks specific to the front end

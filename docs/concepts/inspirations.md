# Inspirations

None of the ideas in these templates is new. This page lists where each one comes from, what we take, what we leave out and which check enforces it. The principles that only apply to one stack are in that template's `docs/concepts/architecture.md`: [template-vite](../../templates/vite/docs/concepts/architecture.md), [template-next](../../templates/next/docs/concepts/architecture.md), [template-react-native](../../templates/react-native/docs/concepts/architecture.md) and [template-fastify](../../templates/fastify/docs/concepts/architecture.md).

The first five justify the axioms of [intent.md](intent.md). The others justify the folder layout.

## Fitness functions

From *Building Evolutionary Architectures* (Neal Ford, Rebecca Parsons, Patrick Kua, O'Reilly, 2017): an architectural property is protected by an automated test that fails when the property breaks. [ArchUnit](https://www.archunit.org/) does it for Java.

We take the whole idea. It is the Reproducible axiom: layers, import directions, file names and folder kinds are all fitness functions, run on every commit.

We leave out the broader practice around them (evolutionary change, metrics over time). Our checks are pass or fail.

Enforced by dependency-cruiser, check-tree, check-repo, check-doc-links and the `@brutalway/*` lint plugins.

## Poka-yoke

From the Toyota Production System (Shigeo Shingo): design the process so a mistake is either impossible or flagged at once, where it happens.

We take the "at once": the Claude Code hook lints each file right after the agent writes it, and the pre-commit hook runs `npm run check`. This is the Teaching axiom.

We leave out nothing in particular, but we rarely make mistakes impossible. Most of the time we flag them.

Enforced by `@brutalway/agent-hook` and the git hook in `.githooks/` of each template.

## One obvious way to do it

From the Zen of Python ([PEP 20](https://peps.python.org/pep-0020/)) and Prettier's [option philosophy](https://prettier.io/docs/option-philosophy): when there is one way to write something, nobody spends time choosing or arguing.

We take it beyond formatting, to code constructs: function declarations, `type` over `interface`, `for...of` over `forEach`. This is the Unified axiom.

We leave out the "obvious" part. A rule here can be arbitrary, as long as it is the only one.

Enforced by Prettier and `@brutalway/oxlint-config-typescript`.

## The Norminette

From [42](https://42.fr/), the coding school: every C project is checked by the Norminette before any student reads it, and one error gives 0 to the whole project. The norm is written in a PDF, but the tool decides. It also makes every project look the same, so any student can review any other.

We take the verdict without appeal (the Reproducible axiom) and the hard limits on size, at the `brutal` level: a function holds 25 lines at most, takes 4 parameters and declares 5 variables, and a file declares 5 functions. Small units are easier to name and to review, by a peer or by an agent.

We leave out what only makes sense in C or what Prettier already decides: the 42 header (git records the author), `return (x);`, the blank line after the declarations, the `s_`, `t_` and `g_` prefixes and snake_case, since our names follow the export. We indent with tabs, as the Norminette does, for another reason: each reader sets the width in their editor, see [Tabs](tabs.md). Lines wrap at 100 columns instead of 80, because at 80 Prettier leaves long import paths and Tailwind classes over the limit ([#82](https://github.com/Elnop/brutalway/issues/82)). Import and re-export lines are exempt from the limit, since the layout's paths (domains, sub-features, kind folders) make them long and Prettier cannot wrap a one-specifier import ([#186](https://github.com/Elnop/brutalway/issues/186)); strings and code stay strict. The constructs the Norminette forbids (`for`, `switch`, `do...while`, globals) are not decided yet ([#71](https://github.com/Elnop/brutalway/issues/71)).

Enforced by `@brutalway/oxlint-config-typescript` (`max-lines-per-function`, `max-depth`, `max-nested-callbacks`, `max-params`, and its own `function-size/max-variables` and `function-size/max-functions`) and `@brutalway/prettier-config` (`printWidth: 100`).

## Convention over configuration

From the [Rails doctrine](https://rubyonrails.org/doctrine): the framework decides where files go and what they are called, so the developer does not have to.

We take the default layout and the naming rules, which make the Legible axiom work.

We leave out the implicit magic. Rails finds a file because of its name at runtime and fails silently when it is misnamed. Here nothing is loaded by convention: imports are explicit, and a misnamed file fails the check.

Enforced by `@brutalway/eslint-plugin-file-named-after-export` and check-tree.

## Feature-Sliced Design

[Feature-Sliced Design](https://feature-sliced.design/) splits a front end into layers (`app`, `pages`, `widgets`, `features`, `entities`, `shared`), each importing only the layers below it, and slices of the same layer never import each other.

We take the layers and the import rules, which are the Bounded axiom. Our layers are `app`, `features`, `shared` and `domains`, which groups features at the level of `features` and gives them a private `shared/`. They apply to the API as well as to the front end. An FSD slice of `features` is what we call a feature, and an FSD slice of `shared` is a shared feature: a folder of `shared/features/` named after its concept. We use the word slice only when we talk about FSD itself, see the [glossary](../reference/glossary.md).

We leave out three of the layers (`pages`, `widgets`, `entities`), which are hard to tell apart in a small app, and the public API of each slice, an `index.ts` that re-exports what the slice exposes. We forbid barrel files: an import points to the file that defines the export.

Enforced by `@brutalway/dependency-cruiser-config`.

## Screaming Architecture

From [Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html) (2011): the folder tree should tell what the application does, not which framework it uses.

We take the domain names inside the layers: `features/todo-list/`, `shared/features/todos/`. A feature reads as one unit and can be deleted as one.

We leave out two things. The top level of `src/` shows the layers, not the domain. And the framework stays visible in file names (`todosStore.ts`, `TodosSchemas.ts`), because a predictable name is worth more to us than hiding the framework.

Enforced by `@brutalway/dependency-cruiser-config` (no import between features).

## Vertical Slice Architecture

From [Jimmy Bogard](https://www.jimmybogard.com/vertical-slice-architecture/): group code by feature, from the endpoint to the database, instead of by technical layer.

We take the cohesion of a feature: its routes, service, components and styles sit together.

We leave out one handler per request and the mediator that dispatches them. Shared business code goes to a shared feature instead of being duplicated between features.

Enforced by `@brutalway/dependency-cruiser-config`.

## Clean Architecture and Hexagonal Architecture

From [Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) and [Alistair Cockburn](https://alistair.cockburn.us/hexagonal-architecture/): dependencies point toward the business code, and the outside world (database, HTTP, UI) plugs in through ports and adapters.

We take the dependency rule in its simplest form: a layer depends only on the layers below it, and the database driver is only imported by queries.

We leave out ports and adapters as a layer of their own, and entities and use case classes. In a template, they double the number of files before there is anything to abstract. The closest thing to a port is the type of the queries object a service receives in template-fastify.

Enforced by `@brutalway/dependency-cruiser-config`.

## Domain-Driven Design

From Eric Evans (*Domain-Driven Design*, 2003): the code uses the words of the domain, the ubiquitous language.

We take the naming: folders, files and exports are named after domain things (`todos`, `todo-list`, `todo-stats`).

We leave out the tactical patterns (aggregates, value objects, repositories as a domain concept) and bounded contexts.

Not enforced: no tool can tell a domain name from a bad one.

## Atomic Design

From [Brad Frost](https://atomicdesign.bradfrost.com/): UI components sorted into atoms, molecules, organisms, templates and pages.

Listed here because our Atomic axiom shares the word, and the two are unrelated. We leave it out: components are sorted by role (orchestrator or presenter) and by feature, not by size.

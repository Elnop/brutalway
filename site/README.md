# site

The landing page of the project, published on GitHub Pages at [brutalway.elnop.dev](https://brutalway.elnop.dev/) by the Pages workflow at the root of the repository.

It was created with `npm create brutal` from template-vite, without the example, zustand, component tests, e2e, CI or the Claude Code hook. The conventions of the template apply: `npm run check` has to pass before a push, and the Pages workflow runs it again before deploying.

The landing page is one feature, `src/features/landing/`, and each of its sections is a sub-feature in `src/features/landing/features/`. The six axioms are used by two of them, the hero and the axiom grid, so they live in the feature's `src/features/landing/shared/`. The header and the footer are sub-features of `src/features/site/`, whose `SiteLayout` wraps both the landing page and the docs pages.

The docs pages under `#/docs` are not part of the build. When someone opens them, the site lists the `docs/` folder of each repository with the GitHub API, fetches the Markdown from `raw.githubusercontent.com` and renders it. A push to `main` that adds or changes a doc shows up within a few minutes, without a redeploy. The repositories and the files outside `docs/` are listed in `src/features/docs/configs/DocsConfig.ts`, with the npm name of each package, which the end of its page links to next to the GitHub file and a link to open an issue. The roadmap page has no file: it is built from the issues of the repository, read with the GitHub API in the same way.

The dependency graph under `#/graph` is the feature `src/features/graph/`, loaded on demand. `#/graph` is a form inside the site layout: a GitHub repository URL, or a JSON file produced by `brutal-graph --json`, dropped or chosen. Submitting either one opens a full-height view, with the site header on top (no footer) and the graph header below it, a single row from `brutal-graph`: `#/graph?repo=owner/repo` for a repository (the row shows a link back to the form and `@commit` before the `owner/repo` breadcrumb, then the counts, and a "Copy link" button at the end) and `#/graph?file` for a JSON file (the row shows the link back, the file name, then the counts). While loading, reading or on error, a minimal bar with the link back to the form replaces it. A `?repo=` link can be shared and opens the view directly. The parsed JSON only lives in memory, so reloading `?file` goes back to the form with a message asking to load the file again. Its package is listed with the others in `src/features/docs/configs/DocsConfig.ts`.

```sh
nvm use
npm install
npm run dev
```

The Vite `base` is `./`, so the build works under any path, including after the repository is renamed.

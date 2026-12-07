# site

The landing page of the project, published on GitHub Pages at [brutalway.elnop.dev](https://brutalway.elnop.dev/) by the Pages workflow at the root of the repository.

It was created with `npm create brutal` from template-vite, without the example, zustand, component tests, e2e, CI or the Claude Code hook. The conventions of the template apply: `npm run check` has to pass before a push, and the Pages workflow runs it again before deploying.

The landing page is one feature, `src/features/landing/`, and each of its sections is a sub-feature in `src/features/landing/features/`. The six axioms are used by two of them, the hero and the axiom grid, so they live in the feature's `src/features/landing/shared/`. The header and the footer are sub-features of `src/features/site/`, whose `SiteLayout` wraps both the landing page and the docs pages.

The docs pages are built in at deploy time. `npm run build` bundles `src/app/prerender/main.ts` and runs it from `site/`: it reads every Markdown file of the monorepo listed in `src/features/docs/configs/DocsConfig.ts` (the declared files and the `docs/` folder of each source, which must exist) and the roadmap, built from the issues of the repository with the GitHub API. A missing file or folder, or a failing roadmap request, fails the build. Set `GITHUB_TOKEN` to authenticate the issues request and avoid the rate limit, and `ROADMAP_OFFLINE=1` to build locally with an empty roadmap. The last modification date of each page comes from `git log`, so the build needs the git history of the repository. A change to a doc shows up at the next deploy.

The dependency graph under `/graph/` is the feature `src/features/graph/`, loaded on demand. `/graph/` is a form inside the site layout: a GitHub repository URL, or a JSON file produced by `brutal-graph --json`, dropped or chosen. Submitting either one opens a full-height view, with the site header on top (no footer) and a slim bar below it: `/graph/?repo=owner/repo` for a repository (the bar shows `owner/repo @commit`, a "Copy link" button and a link back to the form) and `/graph/?file` for a JSON file (the bar shows the file name). A `?repo=` link can be shared and opens the view directly. The parsed JSON only lives in memory, so reloading `?file` goes back to the form with a message asking to load the file again. Its package is listed with the others in `src/features/docs/configs/DocsConfig.ts`.

```sh
nvm use
npm install
npm run dev
```

The Vite `base` is `/`: the site is served from the root of its own domain, and every page is a real path.

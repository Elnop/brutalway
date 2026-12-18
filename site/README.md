# site

The landing page of the project, published on GitHub Pages at [brutalway.elnop.dev](https://brutalway.elnop.dev/) by the Pages workflow at the root of the repository.

It was created with `npm create brutal@latest` from template-vite, without the example, zustand, component tests, e2e, CI or the Claude Code hook. The conventions of the template apply: `npm run check` has to pass before a push, and the Pages workflow runs it again before deploying.

The landing page is one feature, `src/features/landing/`, and each of its sections is a sub-feature in `src/features/landing/features/`. The six axioms are used by two of them, the hero and the axiom grid, so they live in the feature's `src/features/landing/shared/`. The header and the footer are sub-features of `src/features/site/`, whose `SiteLayout` wraps both the landing page and the docs pages.

The docs pages are built in at deploy time. `npm run build` bundles `src/app/prerender/main.ts` and runs it from `site/`: it reads every Markdown file of the monorepo listed in `src/features/docs/configs/DocsConfig.ts` (the declared files and the `docs/` folder of each source, which must exist) and the roadmap, built from the issues of the repository with the GitHub API. A missing file or folder, or a failing roadmap request, fails the build. Set `GITHUB_TOKEN` to authenticate the issues request and avoid the rate limit, and `ROADMAP_OFFLINE=1` to build locally with an empty roadmap. The last modification date of each page comes from `git log`, so the build needs the git history of the repository. Only files tracked by git are built, so a new doc must be added to git first. A change to a doc shows up at the next deploy.

## URLs and routing

Every page is a real path, with no hash: `/`, `/docs/<source>/<path>/`, `/templates/<source>/<path>/`, `/packages/<source>/<path>/` (`<path>` is the file path without `.md`, case preserved) and `/graph/`. A location store (`useSyncExternalStore` over `window.location`) replaces the old hash router, and the pages link to each other with plain `<a href>`, so moving between pages is a full load. Only the graph pushes history, because its file mode keeps a file in memory. The hash is still used for the section of a docs page to scroll to.

## Graph

The dependency graph under `/graph/` is the feature `src/features/graph/`, loaded on demand. `/graph/` is a form inside the site layout: a GitHub repository URL, or a JSON file produced by `brutal-graph --json`, dropped or chosen. Submitting either one opens a full-height view, with the site header on top (no footer) and the graph header below it, a single row from `brutal-graph`: `/graph/?repo=owner/repo` for a repository (the row shows `@commit` before the `owner/repo` breadcrumb, then the counts, and a "Copy link" button at the end) and `/graph/?file` for a JSON file (the row shows the file name, then the counts). A `?repo=` link can be shared and opens the view directly. The parsed JSON only lives in memory, so reloading `?file` goes back to the form with a message asking to load the file again. Its package is listed with the others in `src/features/docs/configs/DocsConfig.ts`.

## Build pipeline

`npm run build` runs three steps:

1. `vite build` builds the client into `dist/`.
2. `vite build --ssr src/app/prerender/main.ts --outDir dist-server` bundles the prerender entry, so the `@/` alias and TypeScript work as in the app.
3. `node dist-server/main.js` loads the content, lists the routes, renders each one with `react-dom/static` into `dist/<route>/index.html` from the client `dist/index.html` template, with the page data embedded as JSON so the client hydrates it with `hydrateRoot`.

`npm run build:client` and `npm run build:server` run the first two steps alone. `dist-server/` is not versioned.

## Outputs

- One `index.html` per page, with its own title, description, canonical, Open Graph and Twitter tags and JSON-LD (`WebSite` and `SoftwareSourceCode` on the landing page, `TechArticle` on docs pages). `public/og-image.png` is the shared preview image.
- `sitemap.xml` (with `lastmod` from git, the pages that are a duplicate of another one left out), `robots.txt` (everything allowed, the sitemap linked, AI bots not blocked), `llms.txt` (llmstxt.org), `llms-full.txt` (every doc concatenated) and a raw copy of each doc at `/<route>.md`.
- `404.html`, served by GitHub Pages for any unknown path. It is `noindex`.
- Redirect stubs (meta refresh, canonical, `noindex`, outside the sitemap) for `/docs/`, `/templates/`, `/packages/`, for each source root such as `/docs/brutalway/`, which lead to the first page of the source, and for the doc paths that moved.
- The legacy hash redirect: the root `index.html` inlines a small script that turns an old `/#/docs/<source>/<file>.md#section` link (and `#/graph?repo=o/r`, `#/graph?file`) into its new URL. Its table is computed at build time from the same routes. Unknown hashes and in-page anchors such as `#top` are left alone.

## Scripts

- `npm run check:wasm`: the browser wasm of the graph is in `dist/assets`.
- `npm run check:prerender`: every URL of `sitemap.xml` has an `index.html` whose `#root` holds text, and `404.html`, `robots.txt`, `llms.txt`, `llms-full.txt` and `sitemap.xml` exist.
- `npm run preview:pages [port]`: serves `dist/` like GitHub Pages does (`/dir` redirects to `/dir/`, `dir/index.html` is served, unknown paths get `404.html` with the status 404). Port 4173 by default.

## Deploy

The Pages workflow runs on every push to `main`, every day at 04:17 UTC (so the roadmap follows the issues) and on demand. It checks out the full history for `lastmod`, runs `check`, `test`, `build` with `GITHUB_TOKEN` for the roadmap, `check:wasm` and `check:prerender`, then publishes `dist/`. The `site` job of `ci.yml` runs the same steps with `ROADMAP_OFFLINE=1`, so a pull request does not depend on the GitHub API. Locally, set `ROADMAP_OFFLINE=1` too, unless you have a `GITHUB_TOKEN`.

```sh
nvm use
npm install
npm run dev
```

`npm run dev` serves every page from the Vite dev server. A docs page is rendered on the server side from the Markdown files on disk, with an empty roadmap and no `lastmod`, loaded once when the server starts, so a doc edit shows after restarting `npm run dev`. The landing page and the graph are rendered by the client (`createRoot`, no prerendered HTML, no hydration). The redirect stubs (`/docs/`, `/templates/`, `/packages/`), the 404 page and the generated files (`sitemap.xml`, `llms.txt`, raw `.md` copies) only exist in a build: use `npm run build` then `npm run preview:pages` to see them.

The Vite `base` is `/`: the site is served from the root of its own domain, and every page is a real path.

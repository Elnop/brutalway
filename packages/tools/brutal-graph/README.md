# brutal-graph

Maps the imports between the files of a JS, TS or CSS repository and shows them as a navigable graph of nested folders. It runs locally with `npx brutal-graph`, and the same analysis is available as a library with a React view.

## Run it

```sh
npx brutal-graph
npx brutal-graph path/to/repo
```

The CLI analyzes the directory (the current one by default), starts a server on `127.0.0.1`, prints its URL and opens it in the browser, on the landing. Stop it with Ctrl+C. It needs Node 26 or later.

| Flag | Effect |
|---|---|
| `--port <n>` | first port to try, `4321` by default. If it is taken, the next ones are tried, 11 ports in all. `0` lets the system pick a free port |
| `--no-open` | print the URL without opening the browser |
| `--json <file>` | write the graph to `<file>` instead of starting a server, and print `N files, M edges → <file>` |
| `--embed-sources` | store the text of each file in the graph, so the view can show sources without the server |
| `--compare <ref>` or `--compare <base>..<head>` | compare two states of the code: with `--json`, write the diff; without, open the changes view (see [Compare two states](#compare-two-states)) |

The directory is the only positional argument. A bad flag or a second directory exits with code 2. A directory that does not exist, a `--json` file that cannot be written and a server that cannot bind a port exit with code 1, with a one-line message on stderr.

Inside a Git work tree, the files are those that `git ls-files` lists, tracked or not, so what `.gitignore` excludes is left out. Outside one, the directory is walked. Either way, `node_modules`, `dist`, `build`, `.next`, `coverage`, `playwright-report` and `test-results` are left out of the analysis, and so is a file whose real path, through a symbolic link, leaves the directory.

## Compare two states

```sh
npx brutal-graph --compare main
npx brutal-graph path/to/repo --compare v1.0.0..v1.1.0 --json diff.json
```

`--compare <ref>` takes `<ref>` (a branch, a tag, a commit, `HEAD~3`, ...) as the base and the working tree as the head, untracked files included. `--compare <base>..<head>` compares two refs. Each side is analyzed by the same analysis as the graph; a ref is read from the Git objects (`git ls-tree` and `git cat-file`), without checking it out and without touching the working tree or the index. The directory must be inside a Git repository.

With `--json <file>`, the CLI writes the diff JSON (see [The diff format](#the-diff-format)) and exits with 0. Without `--json`, it serves the app like a plain run and opens it on the changes view, `#changes?base=<ref>` or `#changes?base=<base>&head=<head>` (see [Changes view](#changes-view)).

An unknown ref exits with code 2 and a one-line message on stderr, and so does a directory outside a Git repository (`<dir> is not a git repository`). With `--json`, `--port`, `--no-open` and `--embed-sources` have no effect: giving one prints a warning on stderr. Without `--json`, the refs are checked before the server starts, and one that does not exist or that starts with `-` exits with code 2. The command can run from a subfolder of the repository: paths are then relative to that folder, and files outside it are not compared.

A symbolic link is analyzed, on both sides, only when its target, followed through other links, is a file inside the compared folder; the link is read as its target. A link that points outside, or to nothing, is left out.

Renames come from Git, with `git diff --find-renames` between the two sides, with no limit on the number of files examined (`-l0`). Against the working tree, Git runs on a temporary copy of the index to which the working tree is added, so that untracked files take part and the real index is not modified. Adding writes the content of the files that are new or modified in the working tree as loose objects into `.git/objects`: they are not referenced by anything, take little room, and `git gc` removes them. A renamed file counts as the same file: its imports are kept, not removed and added again.

## What it reads

The analysis covers `.ts`, `.tsx`, `.mts`, `.cts`, `.js`, `.jsx`, `.mjs`, `.cjs` and `.css` files, parsed with oxc. It finds static imports, dynamic imports, `require`, re-exports, type imports and CSS `@import`. A single resolver, written in TypeScript, runs the same way in Node and in the browser.

An import is resolved through:

- relative paths, with extensions, `index` files and the `.js` to `.ts` mapping of TypeScript. Declaration files (`types.d.ts`, `index.d.ts`) come after `.ts` and `.tsx`;
- the `paths` and `extends` of every `tsconfig*.json` in the repository, across every variant of a project (`tsconfig.app.json`, `tsconfig.node.json`, and so on): an alias is tried against each of them;
- the `exports`, `main` and `imports` (`#...` specifiers) of `package.json`;
- packages of the same repository, where a path into `dist` is mapped back to its `src`.

What is not in the repository is an external node: an npm package, a Node.js built-in or a network target (see [External dependencies](#external-dependencies)). An import that resolves to nothing is counted as unresolved and listed with its source file, and imports of existing files that are not source (images, fonts, `.json`, `.md`) are counted apart as assets, whether the specifier is relative or goes through a `paths` alias. A `?query` suffix such as `?raw` or `?inline` is dropped before resolving. A name equal to an ignored folder, such as `./build`, still resolves to `build.ts`: only paths inside those folders are skipped. The info panel of a folder lists the unresolved imports of the files it contains. The info panel is hidden when the graph opens: the `Détails «` button on the right edge shows it, and the `»` button in its header hides it again. Selecting a file or a folder does not open it. To go up a folder, use the breadcrumb above the graph.

## The local server

The server only listens on `127.0.0.1`. Every request must carry a `Host` header of `127.0.0.1:<port>` or `localhost:<port>`, which stops DNS rebinding; any other host is refused with 403. The data routes (`/graph.json`, `/source`, `/capabilities`, `/compare` and `/commits`) also refuse with 403 a request whose `Sec-Fetch-Site` header is anything other than `same-origin` or `none`, or whose `Origin` is not the server itself (`http://` followed by the `Host`).

| Route | Answer |
|---|---|
| `GET /graph.json` | the graph |
| `GET /source?path=...&rev=...` | the text of a file, only if the path is listed in the graph. An absolute path, a `..` segment or a NUL is refused with 404. With `rev`, the file is read at that commit (`git show`), only if the path is listed in the graph analyzed for it; a `rev` that is not a safe, existing ref gets 404 |
| `GET /capabilities` | `{ "comparison": true }` when the directory is a Git repository |
| `GET /compare?...` | the comparison of a source: `{ base, head, diff, truncated? }`, or `{ "error" }` with 400. The query holds the source keys of the link (`pr` is not served here): `commit`, `base`, `head`, or nothing for the default |
| `GET /commits?from=<ref>` | the first-parent history from `<ref>` (default `HEAD`), 200 commits at most, as `{ sha, parent, subject, date }` |
| `POST /open` | opens a listed file in your editor, from a JSON body `{ "path": "..." }`. The `Origin` must be the server itself and the content type `application/json`, otherwise 403. Another method gets 405, and a path that is not listed gets 404 |

The editor is the command in `VISUAL`, then `EDITOR`, then `code`; an empty or blank variable is skipped. It is run without a shell, with the absolute path of the file as its last argument. On Windows, `VISUAL` or `EDITOR` must point to an executable (`.exe`): a `.cmd` launcher such as the `code` of VS Code cannot start without a shell.

## The view

The first view of a folder opens its sub-folders only while the whole stays readable, at a fit zoom of 60 % or more in the stage measured when the page loads. Folders open level by level, all or nothing: if every folder of a level can open within the budget they all do, otherwise none of that level opens by itself and nothing deeper does either, so siblings are always treated alike. A folder you expanded still opens at any depth, and one you collapsed stays closed without stopping the levels below. The other folders stay collapsed boxes that show their file count: double-click one to enter it, or press ▸ to open it in place. Opening or closing a folder, the depth buttons and a selection work as usual, and « Tout voir » fits the structure on screen. A folder whose own files and sub-folders are too many for 60 % still opens them all, since nothing can be collapsed.

The « Éléments » control, in the settings panel, sets the budget of that opening, counted in visible elements. The default is a manual budget of 24. « Auto » is the behaviour above, and its field shows the budget computed for the current folder. − and + move the value by 10 and typing a number in the field sets it (Enter or leaving the field applies it, an invalid entry is dropped); either switches to a manual budget between 1 and 500, and the view refits. « Auto » goes back to the automatic budget. The choice is kept in the browser `localStorage` (key `brutal-graph.budget`), the same for every repository, and with nothing stored, or an unreadable value, the budget is 24 (« Auto » is kept only when you chose it). In `GraphRoot`, opening a card of the landing adds `items=<your choice>` to its fragment when it differs from 24, unless the card already sets `items`. Folders you expanded or collapsed keep winning over the budget.

The « Réglages » button, at the top left of the graph, opens a settings panel over the graph (the graph keeps its size). The panel holds, in order: « Affichage » (the « Masquer les dossiers inactifs » and « Masquer les tests » checkboxes), « Éléments », « Zoom » (−, +, « Recadrer » when a file is selected, « Tout voir ») and « Profondeur » (only while a file is selected). It is closed on load, closes with Escape or with the « Réglages » button, and stays open while you use its controls. Mouse wheel zoom and drag panning still work on the graph, and on a touch screen one finger pans and two fingers pinch to zoom around their midpoint; below 900px the « Arborescence » panel starts closed and, once opened, covers the floating buttons; the legend stays at the bottom and the header is a single row: the breadcrumb, whose first segment is the project name, then the counts.

### Landing and links

The page opens on a landing that lists the entry points of the host. The CLI offers three: « Vue simple », which opens the simple view, « Santé », which opens the cycles view (`#cycles`), and « Points chauds », which opens the hotspots view (`#hot`). An entry point whose state names a layer is shown only when its view offers that layer, so a host entry such as `{ view: 'simple', state: { layer: 'cycles' } }` keeps working unchanged. A view declaration may carry `figure(graph)`, a short French string, and the landing shows it on every card whose entry opens that view: `3 cycles` on « Santé » (cycles with the tests hidden, `0 cycle` when there is none), the most imported file and its count on « Points chauds » (`cards.ts · 12`, or `Aucun import`). Both views read the shared keys `tests` and `sel` from the link, and each one its own (`c` for the cycles view, `f`, `measure`, `by` and `imp` for the hotspots view). The landing shows the figures of the repository: files, imports, external packages and HTTP origins (the origins of the network calls and the paths of the site itself, not the node of unresolved targets). Files and imports are counted as the header of the views counts them by default, with the tests hidden, and the files figure says how many tests were left out (`+ 21 tests`). The « Accueil » button of the header goes back to the landing, and « Copier le lien » copies the current address. In the CLI that address is the local one, and the tooltip of the button says that it only works on this machine.

The address fragment holds the state of the view, so a link restores it: `#` is the landing, `#simple` the simple view with nothing changed, and

```
#simple?sel=src/a.ts&cwd=src&depth=3&items=40&tests=1&open=src/x&open=src/y&layer=cycles&ext=package,builtin
```

The part before `?` is the view id. The part after is a list of `key=value` pairs joined by `&`, all optional:

| Key | Meaning |
|---|---|
| `sel` | selected file or folder, a relative path |
| `to` | target file of an import path, a relative path. It is read only with a `sel` that is a file and a different `to`; otherwise it is ignored with the usual notice (see « Import path ») |
| `cwd` | folder of the breadcrumb, a relative path |
| `open`, `shut` | folders opened or collapsed in place, the key repeated for each |
| `depth` | the depth setting |
| `items` | the budget of « Éléments »: a whole number or `auto` |
| `tests` | `1` shows the tests, which are hidden by default |
| `inactive` | simple view: `1` hides the inactive folders. Changes view: the unchanged files are hidden by default, so the key is left out by default and `0` shows them again (`1` is the default, accepted and not written) |
| `layer` | id of the active layer |
| `selx` | selected external dependency, by its `id` in the graph (`package:react`, `http:api.github.com`, `http:?`). It replaces `sel`: a link that holds both keeps `sel` and lists `selx` in the notice |
| `ext` | kinds of external dependencies shown, comma separated (`package`, `builtin`, `http`), or `all`. Missing or empty means none are shown |
| `<layerId>.<key>` | an option of a layer, written only while that layer is active |
| `c` | `cycles` view only: a file of the chosen cycle, a relative path, written as the first file of that cycle by path. Left out for the first cycle (the largest). A path that is in no cycle of what is shown, tests hidden or not, is ignored with the usual notice |
| `f` | `hot` view only: the file at the centre, a relative path. Left out for the first row of the ranking. A path that is not ranked for the measure (a value of 0, a test while the tests are hidden) is ignored with the usual notice |
| `measure` | `hot` view only: `in` (default, not written), `out` or `both` |
| `by` | `hot` view only: a group opened on the « Importé par » side, the key repeated for each. The value is a folder of the graph, `…` (the group `autres`), `<folder>/…` (the `autres` inside an opened folder, nested as `…/…`); anything else is ignored with the notice |
| `imp` | `hot` view only: the same, for a group opened on the « Importe » side |

In the `cycles` view only `c`, `sel` and `tests` are read, and every other key (`layer` included) is ignored with the notice: `sel` is the selected file and must be a file of the chosen cycle, and `tests=1` takes the cycles of the graph with its tests instead of without them. `#cycles` alone is the largest cycle with nothing selected.

In the `hot` view only `f`, `measure`, `by`, `imp`, `sel` and `tests` are read, and every other key is ignored with the notice: `sel` is the centre file or one of its neighbours (a file that imports it, or that it imports), and `tests=1` ranks the files with their tests. `#hot` alone is the most imported file with nothing selected or opened.

`selx` applies only when the external exists in the graph, its kind is in `ext` and a file of the current folder uses it: otherwise it is ignored and listed in the notice. `to` is the target of an import path.

Values are encoded with `encodeURIComponent`, except that `/ : @ ,` stay readable so paths and lists can be read in the address; `+ & = # %` are always encoded, and `+` is never read as a space. A key at its default is left out, `ext` lists its kinds in a fixed order (`package`, `builtin`, `http`) and is written `ext=all` when all three are shown, so a view with nothing changed is only `#simple`. `items` is left out when it equals the default of 24, and `auto` is written as `items=auto`. Zoom and pan are never stored: a link frames the selection, or the whole structure when nothing is selected.

A link may hold things that do not apply to the graph: an unknown key, a path that is not in it, a `depth` out of range, a `layer` the view does not support. They are ignored, the rest applies, and a dismissible notice lists them while the cleaned fragment replaces the address. A link to an unknown view opens the landing with a notice, and a view that needs a capability the host does not give has its own notice. In both cases the address is then replaced by `#`, so « Copier le lien » does not copy the dead link; the notice stays until dismissed.

The browser history follows the state: a change of view, of selection (a file, a folder or an external dependency), of path target (`to`) or of folder adds an entry, so Back undoes it, and any other change (settings, panels, opening a folder in place, the external dependencies switch and its filters) replaces the current one. Turning an external kind off drops the selected external node of that kind, and that change replaces the entry too. The budget stored in `localStorage` is written only when you change it yourself. `GraphApp` alone, which has no link, starts from that preference. In `GraphRoot`, a card of the landing adds the preference to the fragment it opens (`items=auto` for « Auto », nothing when it is 24), so the hash always says what is shown; a pasted or shared link with a fragment and no `items` uses 24, and an `items` read from a link never overwrites the preference.

### External dependencies in the view

The « Dépendances externes » checkbox of the settings panel shows the packages, Node.js built-ins and network targets the files use, in every view. It is off by default, and then the graph is exactly the one without them. Below it, three filters, « Paquets », « Modules Node » and « Origines HTTP », choose the kinds. Turning the switch on shows all three kinds, turning it off hides them, and unchecking the last filter turns the switch off. The state is the `ext` key of the link (`ext=all`, `ext=package,http`), and `GraphApp` alone, which has no link, starts with the externals off.

- External nodes are drawn apart from the folders, in a zone at the right edge of the graph, in columns, after the outside groups. The folders and the outside groups keep their place when the switch is toggled. Each kind has a shape: a pill for a package, a square for a Node.js built-in, an ellipse for an HTTP origin. A node of the `same-origin` scope is labelled with its path (`/api`) and « même origine », and the node of the `unknown` scope is « cible inconnue » (« appel réseau sans cible »), drawn dashed. The legend explains the kinds that are drawn.
- Only the files of the current folder are counted, and a file hidden by « Masquer les tests », by « Masquer les dossiers inactifs » or by a layer filter brings no node and no edge.
- An edge goes from a file, or from the collapsed folder that holds it, to each external it uses. The count of an edge is the number of external edges of the files it groups: one per file, external and kind of use (`static`, `type`, `call`, ...). The aggregation is a single pass over `externalEdges`, and a `VisibleEdge` toward an external has an empty `graphEdges`, so a layer decoration never reads it as an import.
- The file nodes that call a network target the analysis could not resolve carry a `?` badge, and their tooltip says so.
- The « Éléments » budget counts the files and the folders only: the external nodes are not counted, so the folders that open by themselves, in « Auto » as in a manual budget, are the same with the switch on and off.
- Clicking an external node selects it (`selx=<id>` in the link, a new history entry, and never together with `sel`). Double-click does nothing, there is nothing to enter.
- With the switch on, the details panel of a file lists « Paquets importés » (packages and built-ins) and « Appels réseau », only for the kinds that are shown. Each external is a button that selects its node, with its locations underneath, `line:column`, followed by the target (`/repos/:owner/:repo`) when the analysis found one. A location opens the source of the file like « Ouvrir » does, through `SourceProvider.open` or `openUrl`, and is plain text when the host cannot open sources. The details of an external node show its kind, the number of files and of uses, and the files that use it: each one selects and reveals the file.
- It combines with the layers: the cycles layer works with the externals on, external edges are never cycle edges, and « Seulement les fichiers en cycle » keeps the externals of the files it keeps; turning that option on clears a selected external.

### Export the graph

The « Exporter » button of the header, in every view, opens a small menu to save what is on screen as an image. Pick a format, SVG or PNG, then a framing: « Ce que je vois » exports the current viewport, at the current zoom, and « Tout » exports the whole visible graph whatever the zoom, with a margin around it. « Télécharger » saves the file. For a PNG, « Copier » puts the image in the clipboard; it is shown only when the browser lets a page write an image to the clipboard (`navigator.clipboard.write` and `ClipboardItem`). The menu closes with Escape or a click outside, and works the same on a phone.

The image holds the nodes and edges as drawn (selection, search matches, dimmed items and the import path included), the decorations of the active layer, the legend for what is shown, and a title made of the breadcrumb, whose first segment is the project name. In the changes view the title ends with the comparison: ` · PR #12` for a pull request, or ` · base..head` otherwise, where each side is a short commit (7 characters) or `worktree` for the working tree. The colors are read from the theme the page is using, so the image looks like the screen.

- The SVG is standalone: shapes, colors and fonts are written inline, with generic font families as fallback, and it refers to nothing outside itself, so it opens in a browser and in a vector editor. It is built from the scene model and the computed styles of the page, not from a screenshot. The dotted background and the soft shadows of the interface are not drawn.
- The PNG is drawn at 2x from that SVG. A PNG of more than 16 million pixels, or with a side over 16 384 pixels, is not rendered: the menu says « Trop grand pour un PNG, utilisez SVG » and nothing is downloaded. The SVG has no such limit.
- Files are named `<project>-<view>[-<comparison>][-<folder>].svg` or `.png`, with anything outside letters, digits, `.`, `_` and `-` replaced, for instance `myproject-simple-apps-web.svg`. In the changes view the comparison is the title's, sanitized: `PR #12` becomes `-PR-12`, and `base..head` stays as it is.

## Import path

The details panel of a selected file answers « why does A depend on B » with the shortest import paths from A to B. « Chemin vers… » turns on a pick mode, where the next file you click in the graph or in the tree becomes the target (`to` in the link). Folders, the background and double clicks do nothing while picking. When you have selected another file after A, « Chemin depuis <fichier> » in the panel of that file does the reverse: A, the file selected before, becomes the source and the current file the target. « Fermer » or Escape clears the target (while picking, they only cancel the pick and keep an existing target; Escape does nothing while the settings panel is open); so does hiding the tests again while the path goes through a test file, clearing the selection, selecting a folder, or selecting the target itself.

The search is a breadth-first search over file to file edges, of every kind: type-only imports and re-exports count, like dynamic imports. Test files take part in the search whether they are shown or not: when the browsed path goes through a test file, or ends on one, the tests are turned on so that every step is visible. Up to 5 paths of the same minimal length are kept and browsed with « précédent » and « suivant » (the index shown is not in the link). The last search is kept while the source and the target do not change.

The files and imports of the shown path are highlighted over the graph and listed step by step in the panel; clicking a step moves the camera to its node without changing the selection. The folders that hold the path are opened in place (and the current folder moves up if a step is outside it), so every step is visible; they stay open after the path is closed. A layer filter, such as « Seulement les fichiers en cycle », keeps the files of the path. When there is no path the panel says « Aucun chemin d’import de A vers B », and offers « Voir le chemin inverse », which swaps the source and the target, when the other direction has one. Opening a link with `to` shows the details panel.

## Layers

A layer adds information over a view without changing its layout: a class and an intensity on nodes and edges (an edge decoration may also carry a `text`, written at the middle of the edge), a badge on collapsed folders, legend entries and sections in the details panel. A layer is declared once, as a `LayerDeclaration` with an `id`, a `name`, a `description` and the `views` it supports, plus any of `nodeDecoration`, `edgeDecoration`, `folderBadge`, `legend`, `details`, `header`, `filter`, `controls` and `options`. `header` returns figures for the header row (a figure may carry an `action`, which makes it a button, or an `href`, which makes it a link that opens in the page; `neutral: true` draws it in the plain neutral style instead of the highlighted one), `filter` returns a predicate that keeps only some files in the layout, and `controls` returns checkboxes shown under the layer choices, each carrying the `ViewAction` it triggers (`{ type: 'layerState', key, values }` sets an option, empty `values` clears it); a control with `type: 'radio'` is shown as a radio, so a group of controls can pick one value. A `DetailsSection` is a `label` and its `items`, and may carry a `link` (`{ label, href }`) written under its list. The `LayerContext` also gives `view`, the id of the view the layer is shown in (`simple`, so a layer can build links to the other views), and `structure()`, the visible structure of the view (collapsed folders, outside groups, external dependencies), computed once per state. A `VisibleEdge` lists the `graphEdges` it aggregates, so an edge decoration can read the underlying edges. Registering it in `LAYERS` (in `src/features/app/configs/AppConfig.ts`) is all a view needs to offer it.

One layer is active at a time, all off by default. The « Calque » group of the settings panel, with its « Aucun » choice, picks it; it is hidden while no layer supports the view. The controls of the active layer follow the choices. The legend and the details panel follow the active layer, and turning it off gives back exactly the plain display. The active layer is the `layer` key of the link (`#simple?layer=cycles`), and a layer's own options are keys prefixed by its id (`cycles.only=1`), written only while that layer is active. A `layer` the view does not support, and the options of another layer, are ignored and listed in the notice.

### Cycles layer

The « Cycles » layer is the first one in the registry, for the simple view. A cycle is a group of files that import each other in a loop, or a file importing itself. The analysis already flags the edges inside a cycle (`cycle` in the JSON), and the layer reads that flag, so a repository from the CLI, from GitHub or from a loaded JSON file gives the same result. A repository without cycles shows no count and no legend entry.

- Cycle edges are drawn in a dedicated color and dashed, so they read without color; the legend explains it.
- A collapsed folder that touches cycle edges (one end inside it) shows a badge `↻ n` with their count.
- The header shows « Cycles n ». In the simple view it is a link to the cycles view (`#cycles`, with `tests=1` when the tests are shown). In the changes view it keeps selecting the first file, by path, of the next cycle and revealing it, wrapping around after the last.
- The details panel of a file has a « Cycle » list: the files of its cycle, each one a button that selects and reveals it, or an empty list when the file is in none.
- « Seulement les fichiers en cycle » (`cycles.only=1` in the link) keeps only the files in a cycle in the layout, and the folders that hold them. Folder counts keep counting the whole folder. Turning the layer off gives back the plain display, whatever the option.

The layer stays a tinting of the simple and changes views; « Santé » on the landing opens the cycles view instead.

### Cycles view

`#cycles` is a view of its own for the cycles, reached by that address and by the « Santé » card. It starts from the cycles, not from the folder tree: a ranked list on the left, the chosen cycle drawn large in the centre, and the details of a selected file on the right. It needs no capability from the host.

- The cycles are the strongly connected components of the graph as shown: with the tests hidden, the default, they are computed without the test files, so a cycle that only closes through a test disappears and a larger one may shrink. The list holds one row per cycle, largest first and then by path, with its position, a short label (the folder the files share, or `a.ts ↔ b.ts` for two files) and its file count. The header says « N cycles ». When the tests hide some cycles it also offers « +N avec les tests », which sets `tests=1`; once the tests are shown, « Tests inclus » takes them away again.
- The cycle is drawn as a ring: the files sit on a circle in an order that follows the imports, so that most imports join two neighbours, and the remaining imports between the files of the cycle are chords across the ring. Each file is a dot filled with the colour of its kind (the same as in the folder view), with its name and its folder next to it; above 16 files only the names are written. Every import is an arrow. A type-only import is dashed and labelled `type`, usually the cheapest one to break, a dynamic import is dotted, and the legend says so. A file that imports itself is drawn as a small loop. The ring never shrinks the text below its minimal size: a large cycle makes the drawing area scroll.
- « ◀ 1/3 ▶ » moves to the previous or the next cycle, wrapping around, and so do `←` and `→` (or `j` and `k`). `Escape` clears the file selection. The keys are ignored while an input or a select has the focus. Choosing another cycle clears the selection.
- Clicking a file, or choosing it with the keyboard, selects it (`sel` in the link) and opens the details panel: facts, the files it imports, the files that import it, and its source. A file of its lists that is in the drawn cycle is selected in the view; any other one opens in the folder view. The `»` button of the panel, like `Escape`, closes it.
- « Voir dans l'arborescence » opens the folder view on the selected file, or on the first file of the cycle when none is selected: `#simple?sel=<file>&layer=cycles` (with `tests=1` when the tests are shown).
- The history gets a new entry exactly when the cycle shown changes, which includes a default cycle that changes because the tests are shown or hidden, or a chosen cycle that disappears with them; selecting a file and any other change replace the current entry. Back and forward read the link again without writing to it. A `c`, a `sel` or any other key that does not apply is ignored with the notice, and the cleaned link replaces the address.
- « Exporter » saves the ring as an SVG or a PNG, with the title `<project> › Cycles 1/3`, the legend and a frame, in a file named `<project>-cycles-1`. There is no framing choice here: the whole drawing is always exported.
- A repository with no cycle shows « Aucun cycle » and a link back to the landing (and « +N avec les tests » when only a test closes a cycle).
- Under 900 px the list becomes a select above the drawing, and the details panel opens over it, as in the simple view.

### Hotspots view

`#hot` is a view of its own for the files that concentrate the imports, reached by that address and by the « Points chauds » card. A ranked list on the left, the chosen file in the centre of a drawing with its importers on the right and its imports on the left, and the details of a selected file on the right. It needs no capability from the host. The simple view with the hotspots layer keeps its tinting.

- Measures: a segmented control above the list picks « Importé par » (fan-in, default), « Importe » (fan-out) or « Les deux » (their sum), counted as in the layer: distinct files, every kind of import, hidden tests counting for nothing. External packages are not ranked, since they cannot be refactored. Changing the measure keeps the file at the centre only while the new measure still ranks it, and replaces the history entry unless the centre moves.
- The list ranks the files by the measure, then by path, and writes for each row its position, its name, its folder and its value. It shows 20 rows; « Voir plus » adds 20 more, and the row of the file at the centre is always shown. Files with a value of 0 are not ranked. Choosing a row, or `←` and `→` (or `j` and `k`), moves to the previous or the next row, wrapping around, and clears the opened groups and the selection. `Escape` clears the selection.
- The drawing has the chosen file in the centre, what imports it in the right column and what it imports in the left one, each side grouped by folder. The grouping starts from the folder that holds each neighbour (the files at the root form a group named `racine`). While a side has more than 8 groups, the deepest are merged into their parent folder, the smallest first among equal depths, down to the top-level folders; if more than 8 remain, the smallest ones past the 7th merge into `autres (n dossiers)`. A group of one file is drawn as that file. A group is a box with the folder and its number of files (`lib · 30`), joined to the centre by one edge whose thickness grows with that number; a `dont N type` line counts the files that reach the centre only through type imports, the cheapest links to cut, and an edge made only of type imports is dashed. Counts are distinct files, like the list.
- Clicking a group opens it in place (`by=<key>` for the importers, `imp=<key>` for the imports in the link): its files, or its sub-groups if there are more than 8, replace the box in a frame. A folder with more than 8 files in it shows 7 files and a box `+ n fichiers`, which does not open. The `‹` in the header of the frame closes it. Opening `autres (n dossiers)` shows its folders, capped the same way (`…` and `<folder>/…` in the link). Reloading the link reproduces the opened groups.
- Clicking a file box, or the centre, selects the file (`sel`) and opens the details panel: facts, imports, importers and source. A file of its lists that is drawn is selected in the view; any other opens in the folder view. A selected file that sits in a group that is not opened keeps that group highlighted. The tests can be shown or hidden from the header (`tests=1` in the link), which keeps the centre while it is still ranked.
- « Voir dans l'arborescence » opens the folder view on the selected file, or on the file at the centre: `#simple?sel=<file>&layer=hot` (with `tests=1` when the tests are shown).
- The history gets a new entry exactly when the file at the centre changes, whether it comes from `f` or from the default (the most ranked file), so a measure or a tests switch that moves the default centre adds an entry; the opened groups, the selection and any change that keeps the centre replace the current entry. Back and forward read the link again without writing to it. A key or a value that does not apply is ignored with the notice, and the cleaned link replaces the address.
- « Exporter » saves the drawing as an SVG or a PNG, with the title `<project> › Points chauds › cards.ts (importé par)` (`importe`, or `importé par et importe`, for the other measures), the legend and a frame, in a file named `<project>-hot-cards`. There is no framing choice: the whole drawing is exported.
- A repository without any import shows « Aucun import », an empty list and a link back to the landing.
- The drawing fills its area and scales up to 1.6 times; below a minimal size the area scrolls. Under 900 px the list becomes a select above the drawing, the measure control stays on top, and the details panel opens over it.

### Hotspots layer

The « Points chauds » layer (`layer=hot` in the link) shows where the imports concentrate, for the simple view. The measure is chosen in the « Mesure » radio group under the layer choices, and is the `hot.measure` key of the link (`in` by default and not written, `out`, `both`); changing it replaces the history entry, and it is dropped when the layer is off.

- `in` is « Importé par » (fan-in): the number of distinct files that import a file. `out` is « Importe » (fan-out): the number of distinct files it imports. `both` is their sum. Every kind of import counts, the same as in the details panel of a file (static, dynamic, `require`, re-exports, type-only imports and CSS imports), and several imports of the same file count once. A file importing itself counts for nothing, on either side, like in the neighbours of the hotspots view. Hidden test files count for nothing, so the figures match the « importe » and « importé par » facts of the panel.
- What is measured is what the current view shows: the files under the current folder that are not hidden (tests, and, with « inactive folders hidden », what the selection leaves out), and the external dependencies shown. The scale, the legend maximum and the « Top fichiers » list all follow that, so they change when you enter a folder, hide the tests or select something with the inactive items hidden. The counts of a file itself do not depend on the folder (they count all its importers), but an external dependency counts only the files under the current folder.
- Intensity only, no change of size, so the layout stays the same. A file is colored by its measure, a collapsed folder (or a group outside the current folder) by the sum of the measure over its files. The intensity follows a logarithmic scale of the largest value among the visible nodes, so one very imported file does not flatten the others. The legend shows the scale, from low to high, with that maximum. The import path highlight stays on top of the color.
- Without color, a node whose value is at least 2 and at least half of the maximum carries its value as a badge. That badge takes the place of the unknown-call badge (`?`) on the same node.
- Between folders: an edge that links two collapsed folders (or outside folders) shows the number of imports crossing from one to the other, written on the edge. It counts imports (edges of the graph), not files: one file importing two files of the other folder counts 2. When both folders import each other, one label `a ⇄ b` is written on one of the two edges, the first count being the import from the folder that comes first by key to the other; the intensity follows the larger of the two. The strongest couplings are the most intense and thickest. Edges that touch a file or an external dependency are left plain.
- External dependencies, when their switch is on, have a fan-in: the number of files that use them. They are colored like files, count in the scale, and have no fan-out (they are `0` for `out`).
- « Top fichiers » is a section of the details panel, shown whatever the selection: the 10 first files of the view for the measure, then by path when values are equal, each one a button that selects and reveals the file. An external dependency can be listed too, marked `◆`, and selects its node. Files with a value of 0 are not listed.
- The per-file counts are computed once per graph, test visibility and measure; the node values, couplings and list once per visible structure.

In the simple view, the « Top fichiers » section ends with the link « Ouvrir la vue Points chauds » (`#hot`, with `measure=out` or `measure=both` for another measure and `tests=1` when the tests are shown); the changes view has no such link. The layer stays a tinting; « Points chauds » on the landing opens the hotspots view instead.

### Changes view

The « Changements » view shows what a change did to the dependencies: the simple view of the head graph, plus the files and imports that were removed, drawn as ghosts. It is offered on the landing (card « Changements ») only when the host gives the `loadComparison` capability; the CLI gives it inside a Git repository.

- The source is in the link: `pr=<number>`, `base=<ref>` (the working tree against `<ref>`), `base=<ref>&head=<ref>`, or `commit=<sha>` (a commit against its parent). With none of them it is the default: in the CLI the working tree against `HEAD` when it has changes, otherwise the last commit against its parent; on GitHub the last commit against its parent. Changing the source pushes a history entry and loads without reloading the page. The usual keys (`sel`, `cwd`, `open`, `layer`, `ext`, ...) apply too.
- Added files and imports, changed files and removed ones have their own colors; removed ones are faded and dashed, and the legend says so. A collapsed folder shows a badge when something changed inside it. Unless the link names folders to open, only the changed parts and their direct neighbours are open.
- By default the view hides what is unchanged: only the files that were added, modified, renamed or removed (ghosts), the files at the end of an added or removed import, and the folders that hold them are drawn. The « Masquer les fichiers inchangés » checkbox of the settings panel, on by default, turns it off to see every file again; it is the `inactive` key of the link: nothing when the unchanged files are hidden, `inactive=0` once they are shown, so a link keeps the choice and a reload restores it. Unlike in the simple view, the selection does not prune what is shown, and the selected file stays drawn even if it is unchanged. When only test files changed and the tests are hidden, the view says « Seuls des tests ont changé » with a button « Afficher les tests » (`tests=1`) instead of an empty canvas. The hotspots measures follow what is shown. The tree, the header counts and the details panel still read the whole head.
- The header counts added and removed imports, new cycles, new external dependencies and changed files. Each count selects the first matching file, and the next click goes to the next one, wrapping around.
- When the comparison has no dependency change, the view says « Aucun changement de dépendances entre ... et ... » and the navigation stays available. A `truncated` comparison (GitHub lists 300 files at most) shows a notice.
- The ghosts are only drawn: the graph of the view stays the head. The header counts, the details panel, the tree, the import path search, the reach of a selection, the cycles and hotspots layers read the head only, and a ghost cannot be selected. Removed external dependencies are drawn the same way, as ghost edges (and ghost nodes for an external that left).
- The link does not carry the computed opening of folders, only the folders you changed.
- The source panel reads the file at the revision of the head (the working tree when the head is the working tree), and a removed file at the base.
- With the `listCommits` capability the bar offers « Commit précédent », « Commit suivant » and a list of commits; choosing one pushes `commit=<sha>`. The list is paged back from the tip until it holds the commit shown, so « Commit suivant » works from an old commit.
- The cycles and hotspots layers work in this view, and so does the external dependencies switch.

## The JSON format

`--json` and `analyzeRepo` produce a graph with a `formatVersion`, currently `"2.0"`:

```json
{
  "formatVersion": "2.0",
  "tool": { "name": "brutal-graph", "version": "0.1.0" },
  "createdAt": "2026-12-06T10:00:00.000Z",
  "repo": { "label": "my-repo", "url": null, "commit": null },
  "projects": [{ "path": ".", "name": "my-repo" }],
  "files": [{ "path": "src/main.ts", "role": "entry", "lang": "ts", "size": 120 }],
  "edges": [{ "from": 0, "to": 1, "kind": "static", "cycle": false }],
  "externals": [
    { "id": "package:react", "kind": "package", "name": "react" },
    { "id": "http:api.github.com", "kind": "http", "name": "api.github.com", "scope": "remote" }
  ],
  "externalEdges": [
    {
      "from": 0,
      "to": 0,
      "kind": "static",
      "locations": [{ "line": 1, "column": 22, "target": "react" }]
    },
    {
      "from": 0,
      "to": 1,
      "kind": "call",
      "locations": [{ "line": 8, "column": 3, "target": "/repos/:owner/:repo" }]
    }
  ],
  "unresolved": 1,
  "unresolvedImports": [{ "from": 0, "specifier": "./gone" }],
  "assets": 2
}
```

- `from` and `to` of an edge are indexes into `files`.
- `kind` of an edge is `static`, `dynamic`, `require`, `reexport`, `type` or `css`.
- `role` is `entry`, `component`, `hook`, `module`, `types`, `config`, `style`, `content` or `test`.
- `unresolvedImports` is read as an empty list when a file does not have it. It lists each import that resolves to nothing: `from` is an index into `files` and `specifier` is the text as written in the source, query included. `unresolved` is the length of that list.
- `assets` is optional: a file written before it existed does not have it.
- `content` appears on a file only with `--embed-sources`.
- `externals` and `externalEdges` are described below. `externalEdges` is read as an empty list when a file does not have it.

### External dependencies

Each `externals` entry is a node outside the repository, with a unique `id` (`<kind>:<name>`, a duplicate id makes the file invalid), a `kind`, a `name` and, for `http` nodes, a `scope`. The kind is an open string, so other kinds (environment variables, databases) can be added in a minor version. A reader keeps the kinds it does not know and ignores them.

| `kind` | `name` | Meaning |
|---|---|---|
| `package` | `react`, `@scope/name` | an npm package: the bare specifier with its scope, subpaths folded into the package (`lodash/fp` is `lodash`) |
| `builtin` | `node:fs` | a Node.js built-in, whether imported as `node:fs`, `fs` or `fs/promises` |
| `http` | `api.github.com`, `/api`, `?` | a network target, grouped by origin |

The `scope` of an `http` node says what its name is: `remote` for an origin (`api.github.com`, `localhost:3000`, even a host that is called `unknown`), `same-origin` for a path of the site itself (`/api`, grouped by first segment, or `/`), and `unknown` for the single node `http:?` of calls whose target cannot be resolved. The name of that node is `?`, which cannot be a host, so it never collides with a real origin: a host app shows its own label for it. `scope` is optional for other kinds and a reader ignores a value it does not know.

A package of the repository that resolves to its files stays internal and never appears here. The bare names of built-ins (`fs`, `path`, ...) are taken for built-ins even though an npm package can share the name (`buffer`, `process`, `punycode`).

Each `externalEdges` entry says that the file `from` (an index into `files`) uses the external `to` (an index into `externals`). A file has at most one edge per external and `kind`, and each use is one item of `locations`, sorted by position:

- `kind` is the import kind (`static`, `dynamic`, `require`, `reexport`, `type`, `css`) for a package or a built-in, and `call` for a network call;
- `line` and `column` start at 1 and point at the specifier of an import, or at the start of a call;
- `target` is the specifier as written (`lodash/fp`, `node:fs/promises`) for an import, and the path of the URL for a call. It is missing for a call whose target cannot be resolved.

The files that use an external are the `from` of its edges. A host that collapses folders adds up the edges of the files inside.

Network calls are found for `fetch` (also `globalThis.fetch`, `window.fetch`, `self.fetch`) and for the HTTP clients that the file imports or requires: `axios`, `ky`, `got`, `ofetch`, and `get` and `request` of `node:http` and `node:https`. The first argument is read as a URL, or as an options object: its `url` option, or `hostname` / `host`, `port` and `path` for `node:http` and `node:https`. The scheme is read in any case and the host is lowercased. An instance made with `axios.create`, `ky.create`, `ky.extend`, `got.extend` or `ofetch.create` is followed too, `const api = axios.create({ baseURL: 'https://api.x.io/v1' })` then `api.get('/users')` giving `api.x.io` and `/v1/users`. A literal `baseURL`, `baseUrl` or `prefixUrl` is joined to the path of each call. An instance without the option inherits the base of the client it comes from; one with an option that is not a literal (`process.env.API_URL`, a variable) sends its relative calls to the `http:?` node. An instance without any base only resolves absolute URLs and paths from the root. Clients are found through `import`, `require`, `require(...).default` and a destructured `require`. A file that declares its own `fetch` or client name (function, class, variable, plain parameter, or import of a local module) is not read for that name, wherever the declaration is in the file. Names that are destructured (`load({ fetch })`, `const { fetch } = event`), and `fetch` taken from `node-fetch`, `cross-fetch`, `isomorphic-fetch` or `undici` by `import` or `require`, still count as the network `fetch`. With `host` and `port` options, a port written in `host` wins, and a `port` that is not a literal gives an unknown target:

- a literal or template URL `https://api.github.com/repos/${owner}/${repo}?page=2` becomes the `api.github.com` node, with the target `/repos/:owner/:repo`: the host is lowercased, the port is kept, the query and the fragment are dropped, and a dynamic segment becomes `:name` after the variable or the property;
- a path from the root of the site, such as `/api/users/${id}`, is grouped by its first segment under the `/api` node, with the whole path as target (`/api/users/:id`); a call to the root is grouped under `/`;
- anything else becomes a call to the `http:?` node (scope `unknown`), without target, so that the file is still marked as calling the network: a variable, a URL that starts with a variable (`${BASE}/users`), a host with a variable, a relative path without a leading slash.

Calls made inside `node_modules` and URLs built across several functions or files are not followed.

### Versions

The format 2.0 replaces the `externals` of 1.x, which were `{ name, count }` entries without the files that use them. `parseGraphJson` still reads a 1.x file: each of its externals becomes a `package` node (a `builtin` node for a `node:` name or a bare built-in name), with no `externalEdges` because 1.x does not say which file imports what, and the count is dropped. The graph it returns has the version 2.0.

The version follows one policy. A file with a major version other than 1 or 2 is refused with an error that names the supported versions, because its meaning may have changed. A file with a newer minor version than the current one is read, with a warning, because it only adds fields and values: an unknown `role` is read as `module`, an unknown `lang` as `ts` and an unknown `kind` as `static`. With the supported version, an unknown value is an error. `parseGraphJson` applies it and returns either the graph, with its warning, or an error message.

## The diff format

`--compare ... --json` and `diffGraphs` produce a diff with a `diffFormatVersion`, currently `"1.0"`. It compares two graphs by file path, not by index:

```json
{
  "diffFormatVersion": "1.0",
  "tool": { "name": "brutal-graph", "version": "0.3.1" },
  "base": { "label": "my-repo", "url": null, "commit": "3f2c..." },
  "head": { "label": "my-repo", "url": null, "commit": null },
  "files": {
    "added": ["src/new.ts"],
    "removed": ["src/gone.ts"],
    "kept": 5,
    "renamed": [{ "from": "src/old.ts", "to": "src/renamed.ts" }],
    "changed": ["src/b.ts", "src/d.ts"]
  },
  "edges": {
    "added": [{ "from": "src/b.ts", "to": "src/a.ts", "kind": "static" }],
    "removed": [{ "from": "src/d.ts", "to": "src/c.ts", "kind": "static" }],
    "kept": 3
  },
  "cycles": {
    "appeared": [{ "files": ["src/a.ts", "src/b.ts"] }],
    "disappeared": [{ "files": ["src/c.ts", "src/d.ts"] }]
  },
  "externals": {
    "added": [{ "id": "package:react", "kind": "package", "name": "react" }],
    "removed": [{ "id": "builtin:node:path", "kind": "builtin", "name": "node:path" }]
  },
  "externalEdges": {
    "added": [{ "path": "src/new.ts", "externalId": "package:react", "kind": "static" }],
    "removed": [{ "path": "src/gone.ts", "externalId": "builtin:node:path", "kind": "static" }],
    "kept": 1
  }
}
```

- `base` and `head` are the `repo` of each analysis. `head.commit` is `null` for the working tree. `tool` is the one of the head.
- `files.changed` lists the kept files whose text differs between the two sides, a renamed file that was also modified included. It is read from the contents, not from the analysis, so it is given to `diffGraphs` by the caller (see `changedPaths`); `diffGraphs` without it leaves it empty.
- A rename maps the path of the base to the path of the head before anything is compared. `files.kept` counts the files of both sides, `renamed` among them, so `files.added` and `files.removed` never list a renamed file, and the paths of `edges`, `cycles` and `externalEdges` are the paths of the head.
- An edge is identified by `from`, `to` and `kind`, an external edge by `path`, `externalId` and `kind`, an external by its `id`. `kept` counts those present on both sides.
- A cycle is identified by its sorted set of files, as the « Cycles » layer groups them. A cycle that gains or loses a file appears in `disappeared` with its old files and in `appeared` with its new ones.
- Lists are sorted. The diff of a graph with itself is empty: nothing added, nothing removed.

## Use it as a library

`brutal-graph/analyze` has no dependency on a browser, on the file system or on React, which is an optional peer. A bundler that resolves the `browser` condition, such as Vite, takes the WebAssembly build of oxc, and the test suite bundles it that way and runs it in Chromium, on a page without cross-origin isolation:

```ts
import { analyzeRepo, memorySourceFs } from 'brutal-graph/analyze';

const fs = memorySourceFs('/repo', {
  'src/main.ts': "import { add } from './add.ts';\nadd(1, 2);",
  'src/add.ts': 'export const add = (a: number, b: number) => a + b;',
});
const graph = await analyzeRepo(fs, { label: 'demo', toolVersion: '0.1.0' });
```

It also exports `diffGraphs`, `parseGraphJson`, `checkFormatVersion`, `FORMAT_VERSION`, the `SourceFs` type, the graph types such as `Graph`, and the `GithubLoadOptions` and `GithubFetch` types of the GitHub loader.

### Public GitHub repositories

```ts
import { analyzeRepo, loadGithubRepo, parseGithubUrl } from 'brutal-graph/analyze';

const ref = parseGithubUrl('https://github.com/owner/repo');
if (ref !== null) {
  const loaded = await loadGithubRepo(ref, { fetch });
  if (!('error' in loaded)) {
    const graph = await analyzeRepo(loaded.fs, {
      label: ref.repo,
      toolVersion: '0.1.0',
      url: loaded.url,
      commit: loaded.commit,
    });
  }
}
```

`parseGithubUrl` accepts `https://github.com/owner/repo`, the short form `owner/repo`, and a `/tree/<ref>/<subdir>` suffix that picks a branch or tag and a folder. It returns `null` for anything else.

Only public repositories are read, with no token, through the GitHub API and `raw.githubusercontent.com`. That brings these limits:

- a repository with more than `MAX_GITHUB_FILES` (5000) source files is refused;
- a file tree that GitHub reports as truncated is refused;
- the API rate limit of anonymous requests applies, and shows as a `rate-limited` error.

The error is `{ code, message }`, with `code` one of `not-found`, `rate-limited`, `truncated`, `too-many-files` and `network`. The `message` is written in French, ready to show to a user. For a repository that hits a limit, run `npx brutal-graph` on a local clone.

### Diff between two analyses

```ts
import { analyzeRepo, changedPaths, diffGraphs } from 'brutal-graph/analyze';

const base = await analyzeRepo(baseFs, { label: 'demo', toolVersion: '0.1.0' });
const head = await analyzeRepo(headFs, { label: 'demo', toolVersion: '0.1.0' });
const renames = [{ from: 'src/old.ts', to: 'src/renamed.ts' }];
const changed = await changedPaths(baseFs, headFs, headFs.paths, renames);
const diff = diffGraphs(base, head, renames, changed);
```

`diffGraphs(base, head, renames?, changed?)` is pure and returns a `GraphDiff` (see [The diff format](#the-diff-format)). `renames` is a list of `Rename` (`{ from, to }`), where `from` is a path of the base and `to` a path of the head; one that matches neither graph is ignored. `changed` is a list of paths of the head whose content changed, for example from `changedPaths(baseReader, headReader, paths, renames)`, which compares the text of each path on the two sides (a reader is `{ read(path) }`, such as a `SourceFs`). The `GraphDiff`, `Rename` and related types, and `DIFF_FORMAT_VERSION`, are exported too.

### GitHub pull requests and commits

```ts
import {
  analyzeRepo,
  diffGraphs,
  loadGithubComparison,
  parseGithubPullUrl,
} from 'brutal-graph/analyze';

const pull = parseGithubPullUrl('https://github.com/owner/repo/pull/12');
if (pull !== null) {
  const loaded = await loadGithubComparison(
    { owner: pull.owner, repo: pull.repo, pull: pull.number },
    { fetch },
  );
  if (!('error' in loaded)) {
    const options = { label: pull.repo, toolVersion: '0.1.0', url: loaded.base.url };
    const base = await analyzeRepo(loaded.base.fs, { ...options, commit: loaded.base.commit });
    const head = await analyzeRepo(loaded.head.fs, { ...options, commit: loaded.head.commit });
    const diff = diffGraphs(base, head, loaded.renames, loaded.changed);
  }
}
```

`loadGithubComparison(target, { fetch })` takes one of:

- `{ owner, repo, pull }`, a pull request: the base is the merge base of the pull request and its head, as in « Files changed » on GitHub;
- `{ owner, repo, base, head }`, two refs (branches, tags or commits): the comparison is exactly `base` against `head`, like `--compare <base>..<head>`;
- `{ owner, repo, commit }`, a commit against its first parent. A commit without parent gives a `not-found` error.

It returns `{ error }`, with the same codes as `loadGithubRepo`, or:

| Field | Meaning |
|---|---|
| `base`, `head` | each a `{ fs, commit, url }` like `loadGithubRepo`. `base.commit` is the commit that was loaded |
| `renames` | read from the `previous_filename` of the renamed files |
| `changed` | the source files of the head whose text differs from the base, renames followed |
| `requestedBase` | the commit asked as the base (for a pull request, its base branch tip) |
| `mergeBase` | the merge base reported by GitHub. It is `base.commit` for a pull request, and equal to `requestedBase` when the head is ahead of the base |
| `truncated` | `true` when the compare API listed 300 files, its limit |

For a pull request, and for two refs where the head is ahead of the base, the compare API lists the changed files, so only those are downloaded for the head and the contents of the other files come from the base. That keeps a pull request inside the anonymous rate limit. For two refs that have diverged (the merge base is not the requested base, which includes a head that is behind), the base is loaded at the requested ref and the head is downloaded whole, and `renames` is empty because GitHub lists the changes from the merge base. When `truncated` is `true` the head is downloaded whole too, and `renames` only holds the renames of the 300 files that were listed, so it may be incomplete; a display of the result should say so. `onProgress(done, total, phase)` is called with `phase` `'base'` then `'head'`, each phase counting its own downloads.

`githubCapabilities(repository, { fetch, toolVersion })` builds `loadComparison` and `listCommits` for a public repository `{ owner, repo }` from `loadGithubComparison` and `loadGithubCommits(target, { fetch })`, which lists the commits of a repository (100 at most, optionally from `sha`), plus `readSource` that reads the files of the sides it loaded. The result goes straight to the `capabilities` of `GraphRoot`; `fetch` is injected, so it is testable without a network.

### React view

`brutal-graph/app` exports the view as `GraphApp`, with its `GraphAppProps` and `SourceProvider` types. It needs React 19, and you must import the stylesheet `brutal-graph/app.css` once:

```tsx
import { GraphApp } from 'brutal-graph/app';
import type { SourceProvider } from 'brutal-graph/app';
import type { Graph } from 'brutal-graph/analyze';
import 'brutal-graph/app.css';

const sources: SourceProvider = {
  read: async (path) => {
    const response = await fetch(`/source?path=${encodeURIComponent(path)}`);
    return response.ok ? response.text() : null;
  },
  openUrl: (path) => `https://github.com/owner/repo/blob/main/${path}`,
};

export function Viewer({ graph }: { graph: Graph }) {
  return <GraphApp graph={graph} sources={sources} title="owner/repo" />;
}
```

| Prop | Meaning |
|---|---|
| `graph` | the graph to show |
| `sources` | optional, a `SourceProvider`. Without it, the view shows only the `content` embedded in the graph (`--embed-sources`), if there is any |
| `title` | optional name of the project, shown as the first segment of the breadcrumb. It defaults to the label of the repository in the graph |
| `leading` | optional React content placed at the start of the header row, before the breadcrumb. It is provided by the host app, for a back link for instance |
| `trailing` | optional React content placed at the end of the header row, after the counts. It is provided by the host app, for actions for instance |

The header is one row: `leading`, the breadcrumb, the counts (`3 fichiers · 2 imports`), a flexible space, the « Exporter » button (see [Export the graph](#export-the-graph)), then `trailing`. Without the two slots it still shows the breadcrumb and the counts. On a narrow screen the row wraps, and a long breadcrumb scrolls horizontally inside its own line instead of pushing `trailing` out of view.

Keep `sources` stable, declared outside the component as above or memoized: a new object on each render reloads the source shown.

A `SourceProvider` has:

- `read(path, revision?)`: the text of a file, or `null` when it is not available. The changes view passes the commit to read it at (absent for the working tree), and a host that cannot read other revisions ignores it;
- `openUrl(path)`: a link to the file, or `null`. It is used when `open` is missing;
- `open?(path)`: opens the file itself, in an editor for instance. When set, it replaces the link.

### React root

`brutal-graph/app` also exports `GraphRoot`, the whole page: the landing, the views, the link and the history. `GraphApp` alone shows the simple view, without landing or history. Both are used the same way, `GraphRoot` taking the props of `GraphApp` (`graph`, `sources`, `title`, `leading`, `trailing`) and these:

```tsx
import { GraphRoot } from 'brutal-graph/app';
import type { GraphRootProps } from 'brutal-graph/app';
```

| Prop | Meaning |
|---|---|
| `linkScope` | optional, `'public'` or `'local'`. With `'local'`, the tooltip of « Copier le lien » says the link only works on this machine |
| `shareUrl` | optional, returns the URL « Copier le lien » copies. It defaults to the current address |
| `entryPoints` | optional, the cards of the landing. It defaults to the simple view |
| `initialFragment` | optional, the fragment to open, for a host that keeps its own routing. It is used only when the address of the page has no `#`, and is then written into the address with `replaceState` |
| `capabilities` | optional, what the host can do: `loadRevision(ref)`, `loadComparison(source)` returning `{ base, head, diff, truncated? }` for a `ComparisonSource` (`{ kind: 'pr', number }`, `{ kind: 'commits', base, head }`, `{ kind: 'commit', sha }`, `{ kind: 'worktree', base }` or `{ kind: 'default' }`), `listCommits(from?)` returning `CommitInfo[]` (`{ sha, parent, subject, date }`), and `readSource(revision, path)` to read a file at a commit when the host has no `sources` that can (`loadComparison` also receives `{ signal }`, aborted when the source changes before the answer). A view that requires a capability the host does not give is not offered |

An `EntryPoint` has an `id`, a `name`, a `description`, the `view` it opens, the `state` of that view as `key: value` fragment pairs, and optionally `requires`, a list of capabilities. The « Changements » entry requires `loadComparison`, and the commit navigation of the changes view requires `listCommits`. The landing hides an entry whose view is unknown or whose required capability is missing. `GraphRootProps`, the props of `GraphRoot` for a host that types them, `Capabilities` and `EntryPoint` are exported as types.

The site documentation follows once the site switches to this version.

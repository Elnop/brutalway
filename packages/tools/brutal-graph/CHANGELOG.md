# brutal-graph

## 0.3.2

### Patch Changes

- 1863e84: The git log format of `readCommits` is a single literal instead of a joined array.

## 0.3.1

### Patch Changes

- 8685224: Mobile fixes. Below 900px the open « Arborescence » panel now sits above the floating « Réglages » and « Détails » buttons instead of under them, and it starts closed there (it stays open by default on larger screens). Two-finger pinch zooms the graph around the midpoint of the fingers, within the same zoom limits as the wheel, and one-finger drag still pans.

## 0.3.0

### Minor Changes

- e552d76: The header of `GraphApp` is now a single row: the breadcrumb, whose first segment is the project name, then the counts. The separate title is gone, and `title` now names the root of the breadcrumb. Two new optional props, `leading` and `trailing`, let the host app place its own content at the start and at the end of that row.

### Patch Changes

- 6acf6d1: The « Éléments » setting now defaults to a manual budget of 24 instead of « Auto ». « Auto » stays selectable, and a choice kept in the browser is still respected.

## 0.2.0

### Minor Changes

- e270315: The details panel is now hidden when the graph opens and stays hidden when you select a file or a folder: the `Détails «` button on the right edge shows it. The `↑ Dossier parent` button next to the breadcrumb is removed; use the breadcrumb links to go up a folder.

  The zoom, depth, element count and the « Masquer les dossiers inactifs » and « Masquer les tests » options move from the header and the bottom toolbar into a settings panel opened by a `Réglages` button at the top left of the graph; it closes with Escape.

  The project name is shown once in the header (never twice when the title is the project label), and the tree panel is headed `Arborescence`. The floating `» Arborescence` and `Réglages` buttons sit in one row, so `Réglages` follows the folded tree toggle whatever its width.

  The stage is wider at load, so the automatic « Éléments » value can be higher than before.

## 0.1.0

### Minor Changes

- e8cd8f3: First release: `npx brutal-graph` maps the imports between the files of a JS, TS or CSS repository as a navigable graph, with a JSON export, a `brutal-graph/analyze` library and a `brutal-graph/app` React view.

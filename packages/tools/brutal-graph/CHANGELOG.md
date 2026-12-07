# brutal-graph

## 0.2.0

### Minor Changes

- e270315: The details panel is now hidden when the graph opens and stays hidden when you select a file or a folder: the `Détails «` button on the right edge shows it. The `↑ Dossier parent` button next to the breadcrumb is removed; use the breadcrumb links to go up a folder.

  The zoom, depth, element count and the « Masquer les dossiers inactifs » and « Masquer les tests » options move from the header and the bottom toolbar into a settings panel opened by a `Réglages` button at the top left of the graph; it closes with Escape.

  The project name is shown once in the header (never twice when the title is the project label), and the tree panel is headed `Arborescence`. The floating `» Arborescence` and `Réglages` buttons sit in one row, so `Réglages` follows the folded tree toggle whatever its width.

  The stage is wider at load, so the automatic « Éléments » value can be higher than before.

## 0.1.0

### Minor Changes

- e8cd8f3: First release: `npx brutal-graph` maps the imports between the files of a JS, TS or CSS repository as a navigable graph, with a JSON export, a `brutal-graph/analyze` library and a `brutal-graph/app` React view.

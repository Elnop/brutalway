import { useId } from 'react';
import type { ReactElement } from 'react';
import type { TreeEntry, TreeModel, ViewAction } from '#src/features/app/AppTypes.ts';

type TreePanelProps = { tree: TreeModel; onAction: (action: ViewAction) => void };

type TreeEmptyProps = { text: string | null };

type TreeSearchProps = { query: string; onAction: (action: ViewAction) => void };

type TreeEntryRowProps = { entry: TreeEntry; onAction: (action: ViewAction) => void };

const CURRENT = { cwd: 'location', selected: 'true', plain: undefined } as const;

function TreeEntryRow({ entry, onAction }: TreeEntryRowProps): ReactElement {
  return (
    <button
      type="button"
      aria-expanded={entry.expanded ?? undefined}
      aria-current={CURRENT[entry.tone]}
      title={entry.title}
      className={`bg-tree-row bg-mono bg-tree-${entry.tone}`}
      style={{ paddingLeft: entry.indent }}
      onClick={() => onAction(entry.action)}
    >
      <span aria-hidden="true" className="bg-tree-caret">
        {entry.caret}
      </span>
      <span
        aria-hidden="true"
        className={`bg-swatch bg-tree-swatch ${entry.swatch ?? 'bg-swatch-none'}`}
      />
      <span className="bg-ellipsis">{entry.label}</span>
    </button>
  );
}

function TreeSearch({ query, onAction }: TreeSearchProps): ReactElement {
  const searchId = useId();
  return (
    <div className="bg-tree-search">
      <label htmlFor={searchId} className="bg-search-label">
        Rechercher
      </label>
      <input
        id={searchId}
        type="search"
        value={query}
        placeholder="chemin ou nom de fichier"
        className="bg-search bg-mono"
        onChange={(event) => onAction({ type: 'query', text: event.target.value })}
      />
    </div>
  );
}

function TreeEmpty({ text }: TreeEmptyProps): ReactElement | null {
  return text === null ? null : (
    <p role="status" className="bg-tree-empty">
      {text}
    </p>
  );
}

export function TreePanel({ tree, onAction }: TreePanelProps): ReactElement {
  return (
    <nav aria-label="Arborescence des sources" className="bg-side bg-side-left">
      <div className="bg-tree-head">
        {tree.label}
        <button
          type="button"
          aria-label="Masquer l’arborescence"
          className="bg-side-hide"
          onClick={() => onAction({ type: 'panel', side: 'tree', open: false })}
        >
          «
        </button>
      </div>
      <TreeSearch query={tree.query} onAction={onAction} />
      <TreeEmpty text={tree.emptyText} />
      {tree.entries.map((entry) => (
        <TreeEntryRow key={entry.key} entry={entry} onAction={onAction} />
      ))}
    </nav>
  );
}

import {
  DOMAIN_LAYOUT_NAMES,
  DOMAIN_LAYOUT_PATHS,
} from '#src/features/stacks/configs/DomainLayoutConfig.ts';
import type { FileEdit, StackChange } from '#src/shared/stack/StackTypes.ts';

const SKELETON_KEPT_FOLDER = 'src/features';

type Overrides = Map<string, string>;

function domainText(text: string, overrides: Overrides): string {
  const override = overrides.get(text);
  if (override !== undefined) return override;
  return [...DOMAIN_LAYOUT_PATHS, ...DOMAIN_LAYOUT_NAMES].reduce(
    (current, [pattern, replacement]) => current.replace(pattern, replacement),
    text,
  );
}

function domainEdit(edit: FileEdit, overrides: Overrides): FileEdit {
  function text(value: string): string {
    return domainText(value, overrides);
  }
  const file = domainText(edit.file, new Map());
  if ('replace' in edit) {
    return { ...edit, file, replace: text(edit.replace), with: text(edit.with) };
  }
  if ('dropLines' in edit) return { ...edit, file, dropLines: text(edit.dropLines) };
  if ('dropSection' in edit) return { ...edit, file, dropSection: text(edit.dropSection) };
  if ('after' in edit) return { ...edit, file, after: text(edit.after), insert: text(edit.insert) };
  return { ...edit, file, before: text(edit.before), insert: text(edit.insert) };
}

function domainMove(move: Record<string, string>, overrides: Overrides): Record<string, string> {
  const entries = Object.entries(move);
  return Object.fromEntries(
    entries.map(([from, to]) => [domainText(from, overrides), domainText(to, overrides)]),
  );
}

function domainChange(change: StackChange, overrides: Overrides): StackChange {
  function text(value: string): string {
    return domainText(value, overrides);
  }
  const { keep, ...rest } = change;
  const kept = (keep ?? []).filter((folder) => folder !== SKELETON_KEPT_FOLDER);
  return {
    ...rest,
    ...(kept.length > 0 && { keep: kept }),
    ...(change.move && { move: domainMove(change.move, overrides) }),
    ...(change.remove && { remove: change.remove.map(text) }),
    ...(change.discard && { discard: change.discard.map(text) }),
    ...(change.edits && { edits: change.edits.map((edit) => domainEdit(edit, overrides)) }),
  };
}

export function domainLayoutChanges(
  changes: StackChange[],
  overrides: Record<string, string> = {},
): StackChange[] {
  const table = new Map(Object.entries(overrides));
  return changes.map((change) => domainChange(change, table));
}

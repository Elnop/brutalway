export function findFirstError<Item>(
  items: Item[],
  check: (item: Item, index: number) => string | null,
): string | null {
  for (const [index, item] of items.entries()) {
    const error = check(item, index);
    if (error !== null) {
      return error;
    }
  }
  return null;
}

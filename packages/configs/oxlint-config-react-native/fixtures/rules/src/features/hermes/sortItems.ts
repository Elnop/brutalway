export async function sortItems(items: number[], bytes: Int8Array, stream: AsyncIterable<number>) {
  const copied = [...items].sort((left, right) => left - right);
  const inPlace = items.sort((left, right) => left - right);
  const reversed = items.toReversed();
  return [
    copied,
    inPlace,
    reversed,
    items.toSorted((left, right) => left - right),
    new Int8Array(bytes).toSorted(),
    await Array.fromAsync(stream),
  ];
}

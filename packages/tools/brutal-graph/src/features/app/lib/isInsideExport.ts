export function isInsideExport(target: EventTarget | null): boolean {
  const closest: unknown = Reflect.get(Object(target), 'closest');
  return typeof closest === 'function' && Reflect.apply(closest, target, ['.bg-export']) !== null;
}

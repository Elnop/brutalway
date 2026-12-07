export const BASE_STATE = {
  paths: ['a.ts', 'b.ts', 'gone.ts', 'c.ts'],
  edges: [
    ['a.ts', 'b.ts'],
    ['gone.ts', 'a.ts'],
    ['c.ts', 'a.ts'],
  ] as Array<[string, string]>,
};

export const HEAD_STATE = {
  paths: ['a.ts', 'b.ts', 'new.ts', 'c.ts'],
  edges: [
    ['a.ts', 'b.ts'],
    ['b.ts', 'a.ts'],
    ['new.ts', 'a.ts'],
  ] as Array<[string, string]>,
};

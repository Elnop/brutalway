import type * as Real from '@/typed/koNoImport';
const impl = () => 1;
export const x = jest.fn<typeof Real.x>(impl);

declare const jest: { fn: (...parameters: unknown[]) => unknown };
declare const vi: { fn: (...parameters: unknown[]) => unknown };
declare const other: { fn: (...parameters: unknown[]) => unknown };
declare function fn(...parameters: unknown[]): unknown;
declare function f(): number;

export const jestTyped = jest.fn<typeof f>(() => 1);
export const viTyped = vi.fn<typeof f>(() => 1);
export const jestBare = jest.fn();
export const jestUntyped = jest.fn(() => 1);
export const jestNoImplementation = jest.fn<typeof f>();
export const viNoImplementation = vi.fn<typeof f>();
export const viTwoTypes = vi.fn<typeof f, number>(() => 1);
export const jestTwoArguments = jest.fn<typeof f>(() => 1, 2);
export const otherTyped = other.fn<typeof f>(() => 1);
export const bareTyped = fn<typeof f>(() => 1);

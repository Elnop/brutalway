import { jest } from '@jest/globals';
const fn = jest.fn();
fn.mock.calls.push([]);
export const calls = fn.mock.calls;
export const size = fn.mock.results.length;
export const raw = Object.keys(fn.mock);

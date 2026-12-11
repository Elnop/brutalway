import { jest } from '@jest/globals';
const name = './a';
jest.mock('@/a/b', () => require(name));
jest.mock('@/a/b', () => ({ run: jest.fn() }));

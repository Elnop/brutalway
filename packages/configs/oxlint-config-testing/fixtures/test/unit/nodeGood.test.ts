import { mock } from 'node:test';
import * as double from '#test-support/mocks/a/b.ts';
mock.module('#src/a/b.ts', { exports: { ...double } });
mock.module('@/a/b', { exports: { ...double } });
mock.module('../../src/a/b.ts', { exports: { ...double } });
mock.module('node:fs', { exports: { readFileSync: () => '' } });

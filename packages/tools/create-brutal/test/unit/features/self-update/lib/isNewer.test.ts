import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isNewer } from '#src/features/self-update/lib/isNewer.ts';

describe('isNewer', () => {
	it('compares numerically, not as text', () => {
		assert.equal(isNewer('0.25.4', '0.24.2'), true);
		assert.equal(isNewer('0.100.0', '0.99.0'), true);
		assert.equal(isNewer('1.0.0', '0.99.9'), true);
		assert.equal(isNewer('0.24.2', '0.24.2'), false);
		assert.equal(isNewer('0.24.1', '0.24.2'), false);
	});

	it('is false for what is not a version', () => {
		assert.equal(isNewer('latest', '0.24.2'), false);
		assert.equal(isNewer('0.25.0', 'dev'), false);
	});
});

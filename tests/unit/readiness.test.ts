import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkReadiness } from '../../src/lib/core/use-cases/check-readiness.ts';

test('reports database health only after a successful probe', async () => {
	assert.deepEqual(await checkReadiness({ check: async () => true }), {
		status: 'ok',
		checks: { database: 'ok' }
	});
});

test('unavailable database does not produce a healthy status', async () => {
	assert.deepEqual(await checkReadiness({ check: async () => false }), {
		status: 'unavailable',
		checks: { database: 'unavailable' }
	});
});

test('database exceptions are contained without exposing connection details', async () => {
	const result = await checkReadiness({
		check: async () => {
			throw new Error('private connection detail');
		}
	});
	assert.equal(result.status, 'unavailable');
	assert.equal(JSON.stringify(result).includes('private connection detail'), false);
});

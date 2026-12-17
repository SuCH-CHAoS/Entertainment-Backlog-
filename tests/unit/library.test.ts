import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filters, readEntry, readGroup, types, LibraryError } from '../../src/lib/core/library.ts';
import { githubIdentity, githubSettings } from '../../src/lib/server/auth/settings.ts';

const entry = (values: Record<string, string>) =>
	readEntry(new URLSearchParams({ title: 'Example', type: 'game', ...values }));
test('title and type suffice for all five classifications', () => {
	for (const type of types) {
		const row = entry({ type });
		assert.equal(row.media.type, type);
		assert.equal(row.personal.completed, false);
		assert.equal(row.personal.rating, null);
		assert.equal(row.personal.ownership, '');
		assert.equal(row.personal.progress, null);
	}
	assert.throws(() => entry({ type: 'unknown' }), LibraryError);
	assert.throws(() => entry({ title: '  ' }), LibraryError);
});
test('release precision, progress, ratings and ownership stay independent', () => {
	for (const release of ['2025', '2025-02', '2024-02-29'])
		assert.equal(entry({ release }).media.release, release);
	const row = entry({
		rating: '0',
		progress: '10.5',
		total: '10.5',
		tags: 'КИНО',
		ownership: 'Wishlist'
	});
	assert.equal(row.personal.rating, 0);
	assert.equal(row.personal.completed, false);
	assert.ok(row.search.includes('кино'));
	const invalid: Record<string, string>[] = [
		{ release: '2025-02-29' },
		{ rating: '10.1' },
		{ progress: '-1' },
		{ type: 'tv', progress: '1.5' },
		{ progress: '1', total: '0' },
		{ progress: '3', total: '2' },
		{ link: 'javascript:alert(1)' },
		{ artwork: 'https://user:pass@example.org' }
	];
	for (const fields of invalid) assert.throws(() => entry(fields), LibraryError);
});
test('membership and category scope validation reject unexpected values', () => {
	assert.throws(() => entry({ group: 'not-an-id' }), LibraryError);
	const fields = new URLSearchParams({ name: 'Play later', kind: 'category', color: 'pink' });
	assert.throws(() => readGroup(fields), LibraryError);
	fields.append('scope', 'game');
	fields.append('scope', 'tv');
	assert.deepEqual(readGroup(fields).scope, ['game', 'tv']);
	fields.set('kind', 'collection');
	assert.deepEqual(readGroup(fields).scope, types);
	assert.equal(filters(new URLSearchParams('order=unsafe&page=-1')).page, 1);
});
test('GitHub sign-in is tied to the exact cloud origin and selected account', () => {
	const url = new URL('http://127.0.0.1:8788');
	const config = {
		DATA_TARGET: 'cloud-development',
		BETTER_AUTH_SECRET: crypto.randomUUID(),
		BETTER_AUTH_URL: url.origin,
		GITHUB_CLIENT_ID: 'test-id',
		GITHUB_CLIENT_SECRET: crypto.randomUUID(),
		GITHUB_USERNAME: 'My-Reader'
	};
	assert.equal(githubSettings(config, url)?.username, 'my-reader');
	assert.equal(githubSettings({ ...config, GITHUB_USERNAME: '' }, url), null);
	assert.equal(githubSettings(config, new URL('http://localhost:8788')), null);
	assert.equal(githubIdentity('my-reader', { login: 'My-Reader', id: 123 }).username, 'my_reader');
	assert.throws(() => githubIdentity('my-reader', { login: 'other', id: 123 }));
});

import assert from 'node:assert/strict';
export async function testLibrary({ users: [a, b], origin, db }) {
	const get = (path, user = a) =>
		fetch(origin + path, { redirect: 'manual', headers: { cookie: user.cookie } });
	async function post(url, input, status = 303, user = a, source = origin) {
		const res = await fetch(origin + url, {
			method: 'POST',
			redirect: 'manual',
			headers: { cookie: user.cookie, origin: source, accept: 'text/html' },
			body: input instanceof URLSearchParams ? input : new URLSearchParams(input)
		});
		assert.equal(
			res.status,
			status,
			url.split('?')[0] + ' action expected ' + status + ' got ' + res.status
		);
	}
	const one = (query, ...values) =>
		db
			.prepare(query)
			.bind(...values)
			.first();
	assert.equal((await fetch(origin + '/library', { redirect: 'manual' })).status, 303);
	const home = await get('/library');
	assert.equal(home.status, 200);
	assert.match(home.headers.get('cache-control'), /no-store/);
	assert.equal(
		home.headers.get('referrer-policy'),
		'same-origin',
		'native form origin must be preserved'
	);
	await post(
		'/library/new?/save',
		{ type: 'game', title: 'Cross' },
		403,
		a,
		'https://other.invalid'
	);
	await post('/library/new?/save', { type: 'game', title: 'Outside', rating: '11' }, 400);
	const category = {
		name: 'Currently playing',
		kind: 'category',
		scope: 'game',
		color: 'pink',
		icon: '★'
	};
	const groupPath = '/library/organize?/save';
	await post(groupPath, category);
	await post(groupPath, { ...category, name: 'Queued' });
	await post(groupPath, { kind: 'collection', name: 'Favourites', color: 'blue' });
	const byName = (name) =>
		one('SELECT id,revision FROM library_groups WHERE owner_id=? AND name=?', a.id, name);
	let cat = await byName(category.name);
	const queue = await byName('Queued'),
		collection = await byName('Favourites');
	await post('/library/organize?/manage', { ...queue, kind: 'category', op: 'up' });
	cat = await byName(category.name);
	await post(groupPath, { ...category, ...cat, name: 'In play' });
	cat = await byName('In play');
	assert.ok(cat);
	console.log('Group creation, reorder and rename passed');
	const entry = {
		title: 'Космос',
		type: 'game',
		rating: '9.5',
		progress: '1.5',
		total: '40',
		notes: 'Private <script>note</script>',
		ownership: 'Wishlist',
		tags: 'Indie',
		edition: 'Director cut',
		release: '2024-02'
	};
	const grouped = (fields) => {
		const p = new URLSearchParams(fields);
		for (const g of [cat, queue, collection]) p.append('group', g.id);
		return p;
	};
	await post('/library/new?/save', grouped({ ...entry, owner_id: b.id }));
	await post('/library/new?/save', { ...entry, type: 'movie', progress: '1', group: cat.id }, 400);
	await post('/library/new?/save', { ...entry, group: cat.id }, 400, b);
	for (const type of ['movie', 'anime', 'animation', 'tv'])
		await post('/library/new?/save', { title: 'Same title', type });
	const find = () =>
		one("SELECT id,revision FROM library_entries WHERE owner_id=? AND media_type='game'", a.id);
	const record = await find();
	const path = '/library/' + record.id;
	const read = async () => {
		const res = await get(path);
		assert.equal(res.status, 200);
		return res.text();
	};
	const content = await read();
	assert.match(content, /&lt;script(?:&gt;|>)note/);
	assert.ok(!content.includes('<script>note</script>'));
	const search = await get(
		'/library?q=' + encodeURIComponent('КОСМОС') + '&group=' + cat.id + '&order=rating'
	);
	assert.equal(search.status, 200);
	assert.ok((await search.text()).includes(entry.title));
	assert.equal((await get(path, b)).status, 404);
	assert.ok(!(await (await get('/library', b)).text()).includes(entry.title));
	await post(path + '?/save', { ...entry, revision: record.revision, title: 'Intruder' }, 404, b);
	await post(path + '?/save', grouped({ ...entry, revision: record.revision, progress: '3' }));
	await post(path + '?/save', { ...entry, revision: record.revision, notes: 'Stale' }, 400);
	const current = await find();
	assert.notEqual(current.revision, record.revision);
	const details = await one(
		'SELECT notes,rating,progress,ownership,completed FROM library_entries WHERE owner_id=? AND id=?',
		a.id,
		current.id
	);
	assert.ok(
		details.notes === entry.notes &&
			details.rating === 9.5 &&
			details.progress === 3 &&
			details.completed === 0 &&
			details.ownership === 'Wishlist'
	);
	console.log('Five media types, search, shared memberships, owner checks and stale edits passed');
	await post(groupPath, { ...cat, ...category, scope: 'movie' }, 400);
	await post(path + '?/archive', { revision: current.revision, archive: 'yes' });
	assert.ok(!(await (await get('/library')).text()).includes(entry.title));
	assert.ok((await (await get('/library?archived=1')).text()).includes(entry.title));
	await post(path + '?/archive', { revision: (await find()).revision, archive: 'no' });
	const remove = { ...cat, kind: 'category', op: 'delete', count: '1', confirm: 'yes' };
	await post('/library/organize?/manage', { ...remove, count: '0' }, 400);
	await post('/library/organize?/manage', remove);
	assert.ok((await read()).includes('Private'));
	const counts = await one(
		'SELECT (SELECT COUNT(*) FROM library_entries WHERE owner_id=?1) AS titles, (SELECT COUNT(*) FROM library_memberships WHERE owner_id=?1) AS assignments',
		a.id
	);
	assert.equal(counts.titles, 5);
	assert.equal(counts.assignments, 2);
	console.log('Archive, restore, category removal and data preservation passed');
}

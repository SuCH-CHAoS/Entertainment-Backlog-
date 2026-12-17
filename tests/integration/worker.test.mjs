import assert from 'node:assert/strict';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { getPlatformProxy } from 'wrangler';
import { symmetricDecrypt } from 'better-auth/crypto';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';

async function worker(t, accounts = false) {
	const root = resolve('.wrangler/integration');
	mkdirSync(root, { recursive: true });
	const state = mkdtempSync(resolve(root, 'run-'));
	const cli = resolve('node_modules/wrangler/bin/wrangler.js');
	const key = () => randomBytes(32).toString('hex');
	const inboxKey = key();
	const vars = accounts
		? ['LOCAL_TEST_AUTH:enabled', 'BETTER_AUTH_SECRET:' + key(), 'LOCAL_INBOX_KEY:' + inboxKey]
		: ['LOCAL_TEST_AUTH:disabled'];
	if (accounts)
		execFileSync(
			process.execPath,
			[cli, 'd1', 'migrations', 'apply', 'DB', '--local', '--persist-to', state],
			{
				windowsHide: true,
				stdio: 'pipe',
				env: { ...process.env, CI: 'true', WRANGLER_SEND_METRICS: 'false' }
			}
		);
	const reservation = createServer();
	reservation.listen(0, '127.0.0.1');
	await once(reservation, 'listening');
	const port = reservation.address().port;
	await new Promise((done) => reservation.close(done));
	const origin = `http://127.0.0.1:${port}`;
	const child = spawn(
		process.execPath,
		[
			cli,
			'dev',
			'--local',
			'--ip',
			'127.0.0.1',
			'--port',
			String(port),
			'--persist-to',
			state,
			...vars.flatMap((value) => ['--var', value]),
			'--log-level',
			'error'
		],
		{
			windowsHide: true,
			stdio: ['ignore', 'pipe', 'pipe'],
			env: { ...process.env, CI: 'true', WRANGLER_SEND_METRICS: 'false' }
		}
	);
	let output = '';
	child.stdout.on('data', (data) => {
		output = (output + data).slice(-6000);
	});
	child.stderr.on('data', (data) => {
		output = (output + data).slice(-6000);
	});
	const proxy = accounts
		? await getPlatformProxy({ persist: { path: resolve(state, 'v3') }, remoteBindings: false })
		: null;
	t.after(async () => {
		await proxy?.dispose();
		if (child.exitCode !== null) return;
		if (process.platform === 'win32') {
			spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
				windowsHide: true,
				stdio: 'ignore'
			});
		} else {
			child.kill('SIGTERM');
			await Promise.race([once(child, 'exit'), delay(5000)]);
			if (child.exitCode === null) child.kill('SIGKILL');
		}
		rmSync(state, { recursive: true, force: true, maxRetries: 5 });
	});
	let ready = false;
	for (let attempt = 0; attempt < 160; attempt++) {
		if (child.exitCode !== null) throw new Error(`Wrangler exited: ${output}`);
		try {
			await fetch(origin, { signal: AbortSignal.timeout(1000) });
			ready = true;
			break;
		} catch {
			await delay(250);
		}
	}
	assert.ok(ready, `Local Worker did not start: ${output}`);
	const get = (path, options) => fetch(new URL(path, origin), options);
	return { origin, get, db: proxy?.env.DB, inboxKey };
}

test('built Worker, static assets and local D1', { timeout: 60_000 }, async (t) => {
	const { origin, get } = await worker(t);
	const securityHeaders = (response) => {
		assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
		assert.equal(response.headers.get('x-frame-options'), 'DENY');
		assert.match(response.headers.get('content-security-policy') ?? '', /frame-ancestors 'none'/);
	};
	await t.test('prerendered homepage works without hydration and has asset headers', async () => {
		const response = await get('/');
		assert.equal(response.status, 200);
		securityHeaders(response);
		const html = await response.text();
		assert.match(html, /IN DEVELOPMENT/);
		assert.match(html, /FREE FOR EVERYONE/);
		assert.doesNotMatch(html, /<script\b/i);
		const stylesheet = html.match(/href="([^"]+\.css)"/);
		assert.ok(stylesheet, 'Expected external stylesheet');
		const css = await get(stylesheet[1]);
		assert.equal(css.status, 200);
		assert.match(css.headers.get('content-type'), /text\/css/);
		securityHeaders(css);
	});
	await t.test('static icon has headers and correct content type', async () => {
		const response = await get('/favicon.svg');
		assert.equal(response.status, 200);
		assert.match(response.headers.get('content-type'), /image\/svg\+xml/);
		securityHeaders(response);
	});
	await t.test('public routes work with accounts disabled and expose no test actions', async () => {
		for (const path of [
			'/about',
			'/terms',
			'/privacy',
			'/status',
			'/login',
			'/signup',
			'/forgot-password',
			'/verify-email'
		]) {
			const response = await get(path);
			assert.equal(response.status, 200, path);
			const html = await response.text();
			assert.doesNotMatch(html, /<script\b|<form\b/i);
			if (path === '/status') assert.match(html, /Read succeeded/);
		}
		assert.equal(
			(await get('/login', { method: 'POST', headers: { origin }, body: new URLSearchParams() }))
				.status,
			503
		);
		assert.equal((await get('/profile', { redirect: 'manual' })).headers.get('location'), '/login');
		assert.equal((await get('/api/auth/get-session')).status, 404);
	});
	await t.test('Drizzle queries actual local D1 through the Worker binding', async () => {
		const response = await get('/api/health');
		assert.equal(response.status, 200);
		assert.equal(response.headers.get('cache-control'), 'no-store');
		securityHeaders(response);
		assert.deepEqual(await response.json(), { status: 'ok', checks: { database: 'ok' } });
	});
	await t.test('unknown API paths return JSON 404 for GET and POST', async () => {
		for (const path of ['/api', '/api/missing']) {
			for (const method of ['GET', 'POST']) {
				const response = await get(path, {
					method,
					headers: { Origin: origin, Accept: 'application/json' }
				});
				assert.equal(response.status, 404);
				assert.equal(response.headers.get('cache-control'), 'no-store');
				securityHeaders(response);
				assert.deepEqual(await response.json(), { error: 'Not found' });
			}
		}
	});
	await t.test('health does not accept a mutation method', async () => {
		assert.equal(
			(await get('/api/health', { method: 'POST', headers: { Origin: origin } })).status,
			405
		);
	});
	await t.test('cross-origin form submissions retain SvelteKit CSRF protection', async () => {
		const response = await get('/api/health', {
			method: 'POST',
			headers: {
				Origin: 'https://untrusted.invalid',
				'Content-Type': 'application/x-www-form-urlencoded'
			},
			body: 'value=untrusted'
		});
		assert.equal(response.status, 403);
	});
	await t.test('development component review is unavailable in production', async () => {
		const response = await get('/design-system');
		assert.equal(response.status, 404);
		const html = await response.text();
		assert.match(html, /PAGE NOT FOUND/);
		assert.doesNotMatch(html, /THE INTERFACE|Example title|example-title/);
		assert.doesNotMatch(html, /<script\b/i);
		const dataResponse = await get('/design-system/__data.json');
		const payload = await dataResponse.json();
		assert.equal(payload.type, 'data');
		assert.ok(payload.nodes.some((node) => node?.type === 'error' && node.error.status === 404));
		assert.doesNotMatch(JSON.stringify(payload), /Example title|example-title|THE INTERFACE/);
	});
	await t.test(
		'missing pages/assets and server bundles are not served as the homepage',
		async () => {
			for (const path of ['/missing', '/missing.css', '/_worker.js', '/_worker.js.map']) {
				const response = await get(path);
				assert.equal(response.status, 404, path);
				assert.doesNotMatch(await response.text(), /FREE FOR EVERYONE/);
			}
		}
	);
});

test('local account lifecycle with an isolated, migrated D1', { timeout: 120_000 }, async (t) => {
	const { origin, get, db, inboxKey } = await worker(t, true);
	const password = crypto.randomUUID();
	const member = (id) => ({
		name: 'Reader ' + id,
		username: 'Reader_' + id,
		email: 'reader' + id + '@example.test',
		password,
		confirm: password
	});
	const first = member(1),
		second = member(2);
	const submit = (path, fields, cookie = '', source = origin) =>
		get(path, {
			method: 'POST',
			redirect: 'manual',
			headers: { origin: source, cookie, accept: 'text/html' },
			body: new URLSearchParams(fields)
		});
	const profile = (cookie = '') => get('/profile', { redirect: 'manual', headers: { cookie } });
	const code = async (email, type = 'email-verification') => {
		const { results } = await db
			.prepare('select ciphertext from test_mail order by expires_at desc')
			.all();
		for (const row of results) {
			const mail = JSON.parse(await symmetricDecrypt({ key: inboxKey, data: row.ciphertext }));
			if (mail.type === type && mail.email === email) return mail.otp;
		}
		assert.fail('Expected a local test message');
	};
	const verify = (email, otp) => submit('/verify-email?/verify', { email, otp });
	const register = async (user) => {
		const res = await submit('/signup', user);
		assert.equal(res.status, 303, 'signup');
		assert.equal(res.headers.get('location'), '/verify-email');
		assert.equal(res.headers.has('set-cookie'), false);
		return code(user.email);
	};
	const login = async (identity, secret, remember = false) => {
		const res = await submit('/login', {
			identity,
			password: secret,
			...(remember ? { remember: 'on' } : {})
		});
		assert.equal(res.status, 303, 'login');
		assert.equal(res.headers.get('location'), '/profile');
		const cookies = res.headers.getSetCookie();
		const session = cookies.find((value) => value.includes('session_token='));
		assert.ok(
			session?.includes('HttpOnly') && /SameSite=Lax/i.test(session),
			'HttpOnly and SameSite on session'
		);
		assert.equal(/Max-Age=|Expires=/i.test(session), remember, 'remember session persistence');
		return cookies.map((value) => value.split(';')[0]).join('; ');
	};
	assert.equal((await profile()).status, 303);
	assert.equal((await submit('/signup', first, '', 'https://other.invalid')).status, 403);
	assert.equal((await submit('/signup', { ...first, email: 'reader@example.com' })).status, 400);
	const mismatch = await submit('/signup', { ...first, confirm: 'different' });
	assert.equal(mismatch.status, 400);
	const mismatchPage = await mismatch.text();
	assert.ok(!mismatchPage.includes(password));
	assert.ok(mismatchPage.includes(first.email) && mismatchPage.includes('href="#confirm"'));
	assert.equal((await submit('/login', { identity: 'x'.repeat(8200) })).status, 400);
	const initial = await register(first);
	assert.equal((await submit('/login', { identity: first.email, password })).status, 400);
	assert.equal((await submit('/verify-email?/resend', { email: first.email })).status, 200);
	const current = await code(first.email);
	assert.equal((await verify(first.email, initial)).status, 400, 'replaced code');
	assert.equal((await verify(first.email, current)).status, 200);
	assert.equal((await verify(first.email, current)).status, 400, 'replay');
	const collision = await submit('/signup', { ...second, username: first.username.toLowerCase() });
	assert.ok([303, 400].includes(collision.status));
	assert.equal((await db.prepare('select count(*) as count from user').first()).count, 1);
	const secondCode = await register(second);
	await db.prepare('update verification set expires_at = 0').run();
	assert.equal((await verify(second.email, secondCode)).status, 400, 'expired');
	await submit('/verify-email?/resend', { email: second.email });
	assert.equal((await verify(second.email, await code(second.email))).status, 200);
	const a = await login(first.email, password);
	const b = await login(second.username.toUpperCase(), password, true);
	const users = (await db.prepare('select id,public_id from user order by email').all()).results;
	assert.ok(
		users.length === 2 &&
			new Set(users.map((u) => u.public_id)).size === 2 &&
			users.every((u) => u.id !== u.public_id)
	);
	const updated = await submit(
		'/profile?/save',
		{
			name: 'Only one',
			bio: 'Private <script>test</script>',
			userId: users[1].id,
			publicId: users[1].public_id
		},
		a
	);
	assert.equal(updated.status, 200);
	const own = await profile(a);
	assert.match(own.headers.get('cache-control'), /no-store/);
	const html = await own.text();
	assert.ok(
		html.includes('Only one') &&
			html.includes(users[0].public_id) &&
			!html.includes('<script>test</script>')
	);
	const other = await (await profile(b)).text();
	assert.ok(
		!other.includes('Only one') &&
			!other.includes(first.email) &&
			other.includes(users[1].public_id)
	);
	assert.equal((await submit('/profile?/save', { name: 'Intruder' })).status, 303);
	assert.equal((await submit('/profile?/logout', {}, b)).status, 303);
	assert.equal((await profile(b)).status, 303, 'logged out');
	const request = (email) => submit('/forgot-password?/request', { email });
	const known = await request(first.email),
		unknown = await request('absent@example.test');
	assert.equal(known.status, 200);
	assert.equal(unknown.status, known.status);
	const resultText = async (response) =>
		(await response.text()).match(/If a matching account exists[^<]+/)?.[0];
	const notice = await resultText(known);
	assert.ok(notice);
	assert.equal(await resultText(unknown), notice);
	const next = crypto.randomUUID();
	const reset = {
		email: first.email,
		otp: await code(first.email, 'forget-password'),
		password: next,
		confirm: next
	};
	const responses = await Promise.all([
		submit('/forgot-password?/reset', reset),
		submit('/forgot-password?/reset', reset)
	]);
	assert.deepEqual(responses.map((r) => r.status).sort(), [200, 400], 'one reset wins');
	assert.equal((await profile(a)).status, 303, 'reset revokes old sessions');
	assert.equal((await submit('/login', { identity: first.username, password })).status, 400);
	const renewed = await login(first.username, next);
	assert.equal((await profile(renewed)).status, 200);
	// Force the last write of a reset to fail on this disposable database.
	// The SQLite adapter must never leave the old session valid alongside a new password.
	await request(first.email);
	const rejectedPassword = crypto.randomUUID();
	const interrupted = {
		...reset,
		otp: await code(first.email, 'forget-password'),
		password: rejectedPassword,
		confirm: rejectedPassword
	};
	await db
		.prepare(
			"CREATE TRIGGER reject_update BEFORE UPDATE OF password ON account BEGIN SELECT RAISE(ABORT, 'test write interrupted'); END"
		)
		.run();
	const rejected = await submit('/forgot-password?/reset', interrupted);
	assert.equal(rejected.status, 503);
	const failurePage = await rejected.text();
	assert.match(failurePage, /Request a new reset code/);
	assert.ok(
		!failurePage.includes('test write interrupted') && !failurePage.includes(rejectedPassword)
	);
	await db.prepare('DROP TRIGGER reject_update').run();
	assert.equal((await profile(renewed)).status, 303, 'failed write revokes active sessions');
	assert.equal(
		(await submit('/forgot-password?/reset', interrupted)).status,
		400,
		'failed write spends the code'
	);
	const finalSession = await login(first.email, next);
	await db.prepare('update session set expires_at = 0').run();
	assert.equal((await profile(finalSession)).status, 303, 'expired session');
	assert.equal((await request('absent@example.test')).status, 429, 'durable request limit');
});

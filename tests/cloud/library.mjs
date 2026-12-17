// Explicitly owner-authorized live test only. Never run from CI or against production.
import { readFileSync } from 'node:fs';
import { getPlatformProxy } from 'wrangler';
import { betterAuth } from 'better-auth/minimal';
import { testUtils } from 'better-auth/plugins';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '../../src/lib/server/infrastructure/database/auth-schema.ts';
import { accountOptions } from '../../src/lib/server/auth/options.ts';
import { testLibrary } from './library-flow.mjs';

const origin = 'http://127.0.0.1:8788';
const configPath = '.cloudflare/wrangler.json';
const config = JSON.parse(readFileSync(configPath, 'utf8'));
const database = config.d1_databases.find((d) => d.binding === 'DB');
if (
	process.argv[2] !== '--approved-media-library-dev' ||
	!database?.remote ||
	database.database_name !== 'media-library-dev' ||
	process.env.CI
)
	throw Error('Run only with approval against the designated development D1.');
const { env, dispose } = await getPlatformProxy({
	configPath,
	persist: false,
	remoteBindings: true
});
const created = [];
try {
	if (
		env.BETTER_AUTH_URL !== origin ||
		env.DATA_TARGET !== 'cloud-development' ||
		!env.BETTER_AUTH_SECRET ||
		env.EMAIL_DELIVERY !== 'off'
	)
		throw Error('Unexpected environment');
	const status = await fetch(origin + '/status', { redirect: 'error' });
	const body = await status.text();
	if (!body.includes('Cloudflare D1') || !body.includes('Account lookup succeeded'))
		throw Error('Cloud preview unavailable');
	const options = accountOptions(async () => {
		throw Error('No mail in tests');
	});
	const auth = betterAuth({
		...options,
		baseURL: origin,
		secret: env.BETTER_AUTH_SECRET,
		database: drizzleAdapter(drizzle(env.DB), { provider: 'sqlite', schema }),
		advanced: { cookiePrefix: 'media-library-cloud', ipAddress: { disableIpTracking: true } },
		plugins: [...options.plugins, testUtils()]
	});
	const { test } = await auth.$context;
	for (let i = 0; i < 2; i++) {
		const username = 'qa_' + crypto.randomUUID().replaceAll('-', '').slice(0, 19);
		const email = username + '@example.test';
		const user = await test.saveUser(
			test.createUser({
				email,
				username,
				name: 'Library QA',
				emailVerified: true,
				publicId: crypto.randomUUID()
			})
		);
		created.push({ email, id: user.id });
		const login = await test.login({ userId: user.id });
		created[i].cookie = login.headers.get('cookie');
	}
	console.log('Two temporary users signed in through Better Auth.');
	await testLibrary({ users: created, origin, db: env.DB });
} finally {
	try {
		for (const { email, id } of created) {
			if (!/^qa_[a-f0-9]{19}@example\.test$/.test(email)) throw Error('Unexpected fixture address');
			await env.DB.batch([
				env.DB.prepare('DELETE FROM auth_window WHERE bucket=?').bind('library:' + id),
				env.DB.prepare('DELETE FROM user WHERE id=? AND email=?').bind(id, email)
			]);
			const row = await env.DB.prepare(
				'SELECT (SELECT COUNT(*) FROM user WHERE id=?1) + (SELECT COUNT(*) FROM session WHERE user_id=?1) + (SELECT COUNT(*) FROM media_items WHERE owner_id=?1) + (SELECT COUNT(*) FROM library_groups WHERE owner_id=?1) AS remaining'
			)
				.bind(id)
				.first();
			if (row.remaining !== 0) throw Error('Test cleanup incomplete');
		}
		console.log('Temporary records removed and checked:', created.length);
	} finally {
		await dispose();
	}
}

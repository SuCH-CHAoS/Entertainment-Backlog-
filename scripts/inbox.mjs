import { getPlatformProxy } from 'wrangler';
import { symmetricDecrypt } from 'better-auth/crypto';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

// Produce a local snapshot outside Vite's root. Never put a code in a URL or terminal log.
const { env, dispose } = await getPlatformProxy({ remoteBindings: false });
try {
	if (env.LOCAL_TEST_AUTH !== 'enabled' || !env.LOCAL_INBOX_KEY)
		throw new Error('Run npm run auth:setup first.');
	const { results } = await env.DB.prepare(
		'SELECT ciphertext,expires_at FROM test_mail WHERE expires_at > ? ORDER BY expires_at DESC LIMIT 20'
	)
		.bind(Date.now())
		.all();
	const lines = [];
	for (const row of results) {
		const { email, type, otp } = JSON.parse(
			await symmetricDecrypt({ key: env.LOCAL_INBOX_KEY, data: row.ciphertext })
		);
		lines.push(
			[email, type, otp, 'expires ' + new Date(row.expires_at).toLocaleTimeString()].join('  |  ')
		);
	}
	if (!lines.length) console.log('No recent test messages.');
	else {
		const path = join(mkdtempSync(join(tmpdir(), 'media-library-')), 'inbox.txt');
		writeFileSync(
			path,
			['Local test mail · newest first. Used or replaced codes no longer work.', ...lines].join(
				'\n'
			),
			{ mode: 0o600, flag: 'wx' }
		);
		console.log('Open the private snapshot in a text editor. Delete it after use.\n' + path);
	}
} finally {
	await dispose();
}

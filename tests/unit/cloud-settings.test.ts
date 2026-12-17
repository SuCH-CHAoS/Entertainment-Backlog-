import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { acceptsAddress, accountSettings } from '../../src/lib/server/auth/settings.ts';
import { resendDelivery } from '../../src/lib/server/infrastructure/resend.ts';

const origin = new URL('http://127.0.0.1:8788');
const cloud = {
	DATA_TARGET: 'cloud-development',
	BETTER_AUTH_SECRET: crypto.randomUUID(),
	BETTER_AUTH_URL: origin.origin,
	DEVELOPMENT_EMAIL: 'operator@example.org',
	RESEND_API_KEY: 're_' + crypto.randomUUID(),
	EMAIL_FROM: 'onboarding@resend.dev'
};

test('cloud uses a dedicated origin, secret and explicit email opt-in', () => {
	assert.equal(accountSettings(cloud, origin)?.mail, null);
	assert.equal(accountSettings({ ...cloud, EMAIL_DELIVERY: 'off' }, origin)?.mail, null);
	assert.equal(accountSettings({ ...cloud, BETTER_AUTH_SECRET: '' }, origin), null);
	assert.equal(accountSettings({ ...cloud, LOCAL_TEST_AUTH: 'enabled' }, origin), null);
	assert.equal(accountSettings({ ...cloud, LOCAL_INBOX_KEY: crypto.randomUUID() }, origin), null);
	assert.equal(accountSettings(cloud, new URL('http://127.0.0.1:5173')), null);
	assert.equal(
		accountSettings(
			{ ...cloud, BETTER_AUTH_URL: 'https://example.org' },
			new URL('https://example.org')
		),
		null
	);
	assert.equal(acceptsAddress(cloud.DEVELOPMENT_EMAIL, cloud), false);
});

test('local and optional cloud mail recipients cannot cross over', () => {
	const enabled = { ...cloud, EMAIL_DELIVERY: 'resend' };
	assert.ok(accountSettings(enabled, origin)?.mail);
	assert.equal(acceptsAddress(cloud.DEVELOPMENT_EMAIL, enabled), true);
	assert.equal(acceptsAddress('elsewhere@example.org', enabled), false);
	assert.equal(acceptsAddress('one@example.test', enabled), false);
	assert.equal(acceptsAddress('one@example.test', {}), true);
	assert.equal(acceptsAddress(cloud.DEVELOPMENT_EMAIL, {}), false);
	assert.equal(
		accountSettings({ ...enabled, EMAIL_FROM: 'a@example.org\r\nbcc: b@example.org' }, origin)
			?.mail,
		null
	);
});

test('email adapter refuses unapproved destinations and hides delivery errors without a network call', async () => {
	const mail = accountSettings({ ...cloud, EMAIL_DELIVERY: 'resend' }, origin)?.mail;
	assert.ok(mail);
	let calls = 0;
	const request: typeof fetch = async (target, options) => {
		calls++;
		assert.equal(target, 'https://api.resend.com/emails');
		assert.equal(options?.redirect, 'error');
		assert.deepEqual(JSON.parse(String(options?.body)).to, [mail.recipient]);
		return new Response('provider detail', { status: 403 });
	};
	const deliver = resendDelivery(mail, 600, request);
	const message = { email: mail.recipient, otp: '12345678', type: 'email-verification' };
	await assert.rejects(deliver({ ...message, email: 'unknown@example.org' }), /Unsupported/);
	await assert.rejects(deliver({ ...message, type: 'sign-in' }), /Unsupported/);
	assert.equal(calls, 0);
	await assert.rejects(deliver(message), { message: 'Unable to deliver account email' });
	assert.equal(calls, 1);
});

test('cloud baseline matches the generated account tables and excludes all local inbox SQL', () => {
	const statements = (name: string) =>
		readFileSync(name, 'utf8')
			.replaceAll('\r', '')
			.split('--> statement-breakpoint')
			.map((statement) => statement.trim());
	const local = statements('migrations/sqlite/0000_local_accounts.sql');
	const remote = statements('migrations/cloud/0000_accounts.sql');
	assert.deepEqual(
		remote,
		local.filter((s) => !s.includes('test_mail'))
	);
	assert.equal(remote.filter((s) => s.startsWith('CREATE TABLE')).length, 5);
	assert.ok(remote.every((s) => s.startsWith('CREATE ')));
});

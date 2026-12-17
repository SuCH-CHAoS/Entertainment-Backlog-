import { getRequestEvent } from '$app/server';
import { env } from 'cloudflare:workers';
import { betterAuth } from 'better-auth/minimal';
import { symmetricEncrypt } from 'better-auth/crypto';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { drizzle } from 'drizzle-orm/d1';
import { lt, sql } from 'drizzle-orm';
import * as schema from '../infrastructure/database/auth-schema';
import { testMail, authWindow } from '../infrastructure/database/schema';
import { accountOptions, codeLifetime } from './options';
import { accountSettings, githubSettings, githubIdentity } from './settings';
import { runtime } from '../infrastructure/cloudflare';
import { resendDelivery } from '../infrastructure/resend';

export function accountsEnabled(url: URL) {
	const settings = accountSettings(runtime, url);
	return settings?.mode === 'local' || !!settings?.mail;
}

export function createAuth(url: URL) {
	return accountsEnabled(url) ? initialize(url) : null;
}

export const githubEnabled = (url: URL) => !!githubSettings(runtime, url);
export const sessionAuth = initialize;

// Check the actual adapter with a fresh random ID. No sessions or mail are created.
export async function checkAccountStore(url: URL) {
	try {
		const auth = initialize(url);
		if (!auth) return 'unconfigured';
		const { internalAdapter } = await auth.$context;
		await internalAdapter.findUserById(crypto.randomUUID());
		return 'ok';
	} catch {
		return 'unavailable';
	}
}

function initialize(url: URL) {
	const keys = accountSettings(runtime, url);
	if (!keys) return null;
	const db = drizzle(env.DB);
	const github = githubSettings(runtime, url);
	const options = accountOptions(async (message) => {
		if (keys.mode === 'cloud') {
			if (!keys.mail) throw new Error('Email delivery is disabled');
			return resendDelivery(keys.mail, codeLifetime)(message);
		}
		if (
			!message.email.endsWith('.test') ||
			!['email-verification', 'forget-password'].includes(message.type)
		)
			throw new Error('Unsupported test message');
		const ciphertext = await symmetricEncrypt({
			key: keys.inboxKey,
			data: JSON.stringify(message)
		});
		const now = Date.now();
		await db.batch([
			db.delete(testMail).where(lt(testMail.expiresAt, now)),
			db
				.insert(testMail)
				.values({ id: crypto.randomUUID(), ciphertext, expiresAt: now + codeLifetime * 1000 })
		]);
	});
	return betterAuth({
		...options,
		secret: keys.secret,
		account: { accountLinking: { enabled: false }, encryptOAuthTokens: true },
		socialProviders: github
			? {
					github: {
						clientId: github.clientId,
						clientSecret: github.clientSecret,
						mapProfileToUser(profile) {
							return githubIdentity(github.username, profile);
						}
					}
				}
			: {},
		onAPIError: { errorURL: url.origin + '/login?github=failed' },
		baseURL: url.origin,
		trustedOrigins: [url.origin],
		database: drizzleAdapter(db, { provider: 'sqlite', schema }),
		advanced: {
			cookiePrefix: 'media-library-' + keys.mode,
			useSecureCookies: url.protocol === 'https:',
			ipAddress: { disableIpTracking: true }
		},
		plugins: [...options.plugins, sveltekitCookies(getRequestEvent)]
	});
}

// The test environment is a single local machine. Use one durable bucket per action,
// independent of caller-supplied usernames and forwarding headers.
export async function allowed(bucket: string, limit: number) {
	const now = Date.now();
	const expired = sql`${authWindow.startsAt} <= ${now - 60_000}`;
	const [window] = await drizzle(env.DB)
		.insert(authWindow)
		.values({ bucket, startsAt: now, attempts: 1 })
		.onConflictDoUpdate({
			target: authWindow.bucket,
			set: {
				startsAt: sql`case when ${expired} then ${now} else ${authWindow.startsAt} end`,
				attempts: sql`case when ${expired} then 1 else ${authWindow.attempts} + 1 end`
			}
		})
		.returning({ attempts: authWindow.attempts });
	return window.attempts <= limit;
}

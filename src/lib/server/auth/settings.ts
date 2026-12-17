export type Settings = Partial<
	Record<
		| 'DATA_TARGET'
		| 'LOCAL_TEST_AUTH'
		| 'LOCAL_INBOX_KEY'
		| 'BETTER_AUTH_SECRET'
		| 'BETTER_AUTH_URL'
		| 'RESEND_API_KEY'
		| 'EMAIL_FROM'
		| 'DEVELOPMENT_EMAIL'
		| 'EMAIL_DELIVERY',
		string
	>
> &
	Partial<Record<'GITHUB_CLIENT_ID' | 'GITHUB_CLIENT_SECRET' | 'GITHUB_USERNAME', string>>;

export function githubSettings(vars: Settings, url: URL) {
	const settings = accountSettings(vars, url);
	const username = vars.GITHUB_USERNAME?.trim().toLowerCase();
	const clientId = vars.GITHUB_CLIENT_ID?.trim();
	const clientSecret = vars.GITHUB_CLIENT_SECRET?.trim();
	if (
		settings?.mode !== 'cloud' ||
		!username ||
		!clientId ||
		!clientSecret ||
		!/^\w[\w-]{0,38}$/.test(username)
	)
		return null;
	return { clientId, clientSecret, username };
}

export function githubIdentity(allowed: string, profile: { login: string; id: string | number }) {
	if (profile.login.toLowerCase() !== allowed) throw new Error('GitHub account is not permitted');
	const login = profile.login.toLowerCase().replaceAll('-', '_');
	return { username: login.length >= 3 && login.length <= 30 ? login : 'github_' + profile.id };
}

const mailbox = /^[a-z0-9._+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

export function accountSettings(vars: Settings, url: URL) {
	const secret = vars.BETTER_AUTH_SECRET;
	if (!secret || secret.length < 32 || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
		return null;

	if (vars.DATA_TARGET === 'cloud-development') {
		if (vars.LOCAL_TEST_AUTH || vars.LOCAL_INBOX_KEY || vars.BETTER_AUTH_URL !== url.origin)
			return null;
		const disabled = { mode: 'cloud' as const, secret, mail: null };
		if (vars.EMAIL_DELIVERY !== 'resend') return disabled;
		const recipient = vars.DEVELOPMENT_EMAIL?.trim().toLowerCase();
		const sender = vars.EMAIL_FROM?.trim();
		const key = vars.RESEND_API_KEY;
		if (
			!recipient ||
			!mailbox.test(recipient) ||
			recipient.endsWith('.test') ||
			!sender ||
			!mailbox.test(sender) ||
			!key ||
			!/^re_[a-zA-Z0-9_-]+$/.test(key) ||
			key === secret
		)
			return disabled;
		return { mode: 'cloud' as const, secret, mail: { recipient, sender, key } };
	}

	const inboxKey = vars.LOCAL_INBOX_KEY;
	if (
		vars.DATA_TARGET ||
		vars.LOCAL_TEST_AUTH !== 'enabled' ||
		!inboxKey ||
		inboxKey.length < 32 ||
		secret === inboxKey
	)
		return null;
	return { mode: 'local' as const, secret, inboxKey };
}

export function acceptsAddress(value: string, vars: Settings) {
	if (value.length > 254 || !mailbox.test(value)) return false;
	if (vars.DATA_TARGET === 'cloud-development')
		return (
			vars.EMAIL_DELIVERY === 'resend' &&
			!value.endsWith('.test') &&
			value === vars.DEVELOPMENT_EMAIL?.trim().toLowerCase()
		);
	return !vars.DATA_TARGET && value.endsWith('.test');
}

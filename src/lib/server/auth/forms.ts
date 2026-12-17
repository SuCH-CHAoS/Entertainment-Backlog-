import { fail, isRedirect, redirect, error, type RequestEvent } from '@sveltejs/kit';
import { isAPIError } from 'better-auth/api';
import { createAuth, sessionAuth, allowed } from './runtime';
import { acceptsAddress } from './settings';
import { runtime, cloudDevelopment } from '../infrastructure/cloudflare';

type Auth = NonNullable<ReturnType<typeof createAuth>>;
type Context = { auth: Auth; headers: Headers; fields: URLSearchParams };
const limits = {
	signup: 5,
	login: 10,
	verify: 8,
	resend: 3,
	recovery: 3,
	reset: 8,
	profile: 15,
	logout: 20
};
type Operation = keyof typeof limits;

const messages: Record<Operation, string> = {
	signup: 'We couldn’t create this account. Check your details or try another username.',
	login: 'Check your sign-in details and make sure you’ve verified your email.',
	verify: 'That code is invalid or expired. Request a new verification code and try again.',
	resend: 'Check the email address and try again.',
	recovery: 'Check the email address and try again.',
	reset: 'That code is invalid or expired. Request a new reset code and try again.',
	profile: 'We couldn’t update your profile. Check your details and try again.',
	logout: 'We couldn’t sign you out. Try again.'
};

type SafeValues = Partial<Record<'name' | 'username' | 'identity' | 'email', string>>;
function safeValues(fields: URLSearchParams): SafeValues {
	const values: SafeValues = {};
	for (const name of ['name', 'username', 'identity', 'email'] as const) {
		const value = fields.get(name);
		if (value && value.length <= 254) values[name] = value;
	}
	return values;
}

export function invalid(message: string, field?: string, status = 400, values: SafeValues = {}) {
	return fail(status, { message, field, success: false, values });
}

export function notice(message: string) {
	return { message, success: true, field: undefined, values: {} as SafeValues };
}

export async function parseForm(request: Request, library = false) {
	if (
		request.headers.get('content-type')?.split(';')[0].trim() !==
		'application/x-www-form-urlencoded'
	)
		return null;
	const reader = request.body?.getReader();
	if (!reader) return new URLSearchParams();
	const decoder = new TextDecoder();
	let text = '',
		size = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		size += value.byteLength;
		if (size > (library ? 98304 : 8192)) {
			await reader.cancel();
			return null;
		}
		text += decoder.decode(value, { stream: true });
	}
	const fields = new URLSearchParams(text + decoder.decode());
	if (fields.size > (library ? 172 : 10)) return null;
	const single = [...fields.keys()].filter((k) => !library || (k !== 'group' && k !== 'scope'));
	if (new Set(single).size !== single.length) return null;
	return fields;
}

export function accountAction(
	operation: Operation,
	run: (context: Context) => Promise<ReturnType<typeof invalid> | ReturnType<typeof notice>>
) {
	return async ({ url, request }: RequestEvent) => {
		const { headers } = request;
		if (headers.get('origin') !== url.origin)
			return invalid('Please submit the form from this site.', undefined, 403);
		const auth =
			operation === 'profile' || operation === 'logout' ? sessionAuth(url) : createAuth(url);
		if (!auth) return invalid('Accounts are unavailable here.', undefined, 503);
		let values: SafeValues = {};
		try {
			const fields = await parseForm(request);
			if (!fields)
				return invalid('Use the form on this page and check the length of your entries.');
			if (!(await allowed(operation, limits[operation])))
				return invalid('Too many requests. Wait a minute and try again.', undefined, 429);
			values = safeValues(fields);
			const result = await run({ auth, headers, fields });
			if ('data' in result) result.data.values = values;
			else if (operation === 'resend' || operation === 'recovery') result.values = values;
			return result;
		} catch (cause) {
			if (isRedirect(cause)) throw cause;
			if (isAPIError(cause) && cause.statusCode < 500)
				return invalid(messages[operation], undefined, 400, values);
			return invalid(
				operation === 'reset'
					? 'We couldn’t confirm the password change. You may have been signed out. Request a new reset code before trying again.'
					: 'The account service is temporarily unavailable. Please try again.',
				undefined,
				503
			);
		}
	};
}

export function getEmail(fields: URLSearchParams) {
	const value = fields.get('email')?.trim().toLowerCase() ?? '';
	return acceptsAddress(value, runtime) ? value : null;
}
export const emailError = (field = 'email') =>
	invalid(
		cloudDevelopment()
			? 'Use the email address configured for this private preview.'
			: 'Use a fictional address ending in .test, such as sam@example.test.',
		field
	);
export function checkPassword(fields: URLSearchParams) {
	const password = fields.get('password') ?? '';
	if (Array.from(password).length < 15 || password.length > 128 || !password.trim())
		return invalid('Use a password of 15 to 128 characters.', 'password');
	if (password !== fields.get('confirm'))
		return invalid('The two passwords don’t match.', 'confirm');
	return password;
}

export function displayName(fields: URLSearchParams) {
	const name = fields.get('name')?.trim() ?? '';
	return name.length > 0 && name.length <= 60 && !/[\x00-\x1f\x7f]/.test(name) ? name : null;
}
export const nameError = () => invalid('Enter a display name of 1 to 60 characters.', 'name');

export async function verifiedUser(auth: Auth | null, headers: Headers) {
	if (!auth) redirect(303, '/login');
	const session = await auth.api
		.getSession({ headers })
		.catch(() => error(503, 'Account service unavailable'));
	if (!session?.user.emailVerified) redirect(303, '/login');
	return session.user;
}

export async function profileUser(auth: Auth | null, headers: Headers) {
	const { name, username, publicId, bio, email } = await verifiedUser(auth, headers);
	return { name, username, publicId, bio: bio ?? '', email };
}

import { redirect } from '@sveltejs/kit';
import { accountAction, invalid } from '#lib/server/auth/forms.ts';
export const actions = {
	default: accountAction('login', async ({ auth, fields, headers }) => {
		const identity = fields.get('identity')?.trim().toLowerCase() ?? '';
		const password = fields.get('password') ?? '';
		const rememberMe = fields.get('remember') === 'on';
		if (!identity || identity.length > 254 || !password || password.length > 128)
			return invalid('Enter your email or username and password.');
		if (identity.includes('@'))
			await auth.api.signInEmail({ headers, body: { email: identity, password, rememberMe } });
		else
			await auth.api.signInUsername({
				headers,
				body: { username: identity, password, rememberMe }
			});
		redirect(303, '/profile');
	})
};

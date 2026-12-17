import { redirect } from '@sveltejs/kit';
import {
	accountAction,
	checkPassword,
	displayName,
	emailError,
	getEmail,
	invalid,
	nameError
} from '#lib/server/auth/forms.ts';
export const actions = {
	default: accountAction('signup', async ({ auth, fields, headers }) => {
		const username = fields.get('username')?.trim() ?? '';
		if (!/^[a-zA-Z0-9._]{3,30}$/.test(username))
			return invalid('Use 3 to 30 letters, numbers, periods or underscores.', 'username');
		const name = displayName(fields);
		if (!name) return nameError();
		const email = getEmail(fields);
		if (!email) return emailError();
		const password = checkPassword(fields);
		if (typeof password !== 'string') return password;
		await auth.api.signUpEmail({ headers, body: { email, password, name, username } });
		redirect(303, '/verify-email');
	})
};

import { redirect } from '@sveltejs/kit';
import {
	accountAction,
	displayName,
	nameError,
	invalid,
	notice,
	profileUser
} from '#lib/server/auth/forms.ts';
import { sessionAuth } from '#lib/server/auth/runtime.ts';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = async ({ url, request }) => ({
	profile: await profileUser(sessionAuth(url), request.headers)
});
export const actions = {
	save: accountAction('profile', async ({ auth, fields, headers }) => {
		await profileUser(auth, headers);
		const name = displayName(fields);
		if (!name) return nameError();
		const bio = fields.get('bio')?.trim() ?? '';
		if (bio.length > 500) return invalid('Keep the biography within 500 characters.', 'bio');
		await auth.api.updateUser({ headers, body: { name, bio } });
		return notice('Your private profile was updated.');
	}),
	logout: accountAction('logout', async ({ auth, headers }) => {
		await auth.api.signOut({ headers });
		redirect(303, '/login');
	})
};

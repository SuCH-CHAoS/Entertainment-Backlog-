import { error, redirect } from '@sveltejs/kit';
import { sessionAuth, githubEnabled, allowed } from '#lib/server/auth/runtime.ts';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = async ({ url, request }) => {
	const auth = sessionAuth(url);
	if (!auth || !githubEnabled(url)) error(404, 'Sign-in unavailable');
	const source = request.headers.get('sec-fetch-site');
	if (source && !['same-origin', 'none'].includes(source)) error(403, 'Open the login page first.');
	if (!(await allowed('github', 10))) error(429, 'Try again in a minute.');
	const result = await auth.api
		.signInSocial({
			headers: request.headers,
			body: {
				provider: 'github',
				callbackURL: url.origin + '/library',
				errorCallbackURL: url.origin + '/login?github=failed',
				disableRedirect: true
			}
		})
		.catch(() => null);
	if (!result?.url || new URL(result.url).origin !== 'https://github.com')
		redirect(303, '/login?github=failed');
	redirect(303, result.url);
};

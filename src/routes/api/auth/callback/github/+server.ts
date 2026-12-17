import { error, redirect } from '@sveltejs/kit';
import { sessionAuth, githubEnabled } from '#lib/server/auth/runtime.ts';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = async ({ url, request }) => {
	const auth = sessionAuth(url);
	if (!auth || !githubEnabled(url)) error(404, 'Sign-in unavailable');
	try {
		const result = await auth.handler(request);
		// Allow the server hook to attach privacy headers to provider redirects.
		return new Response(result.body, { status: result.status, headers: result.headers });
	} catch {
		redirect(303, '/login?github=failed');
	}
};

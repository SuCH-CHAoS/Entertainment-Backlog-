import { error, fail, isRedirect, isHttpError, redirect, type RequestEvent } from '@sveltejs/kit';
import { cloudDevelopment, runtime } from './infrastructure/cloudflare';
import { verifiedUser, parseForm } from './auth/forms';
import { sessionAuth, allowed } from './auth/runtime';
import { libraryStore } from './infrastructure/database/library';
import { LibraryError } from '../core/library';

async function principal({ url, request }: RequestEvent) {
	if (!cloudDevelopment()) error(503, 'Open the connected Cloudflare preview to use your library.');
	return (await verifiedUser(sessionAuth(url), request.headers)).id;
}
export async function library(event: RequestEvent) {
	return libraryStore(runtime.DB, await principal(event));
}

type Store = ReturnType<typeof libraryStore>;
export function change(
	run: (store: Store, fields: URLSearchParams, event: RequestEvent) => Promise<string>
) {
	return async (event: RequestEvent) => {
		const { request, url } = event;
		if (request.headers.get('origin') !== url.origin)
			error(403, 'Submit this form from Media Library.');
		const owner = await principal(event);
		const fields = await parseForm(request, true);
		if (!fields) error(400, 'Use the library form and check the size of your submission.');
		// Preserve the draft only for this private response. Never send the complete request back.
		const draft = Object.fromEntries(
			[...fields].filter(
				([key]) =>
					/^[a-z]{1,24}$/.test(key) && !['password', 'token', 'secret', 'constructor'].includes(key)
			)
		);
		const rejected = (status: number, message: string) =>
			fail(status, {
				message,
				draft,
				groups: fields.getAll('group'),
				scope: fields.getAll('scope')
			});
		try {
			if (!(await allowed('library:' + owner, 60)))
				return rejected(429, 'Too many changes. Wait a minute and try again.');
			const target = await run(libraryStore(runtime.DB, owner), fields, event);
			redirect(303, target);
		} catch (cause) {
			if (isRedirect(cause) || isHttpError(cause)) throw cause;
			if (cause instanceof LibraryError) return rejected(400, cause.message);
			return rejected(503, 'Unable to save. Check the connection and reload before trying again.');
		}
	};
}

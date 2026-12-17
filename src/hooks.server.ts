import { dev } from '$app/env';
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	const oauth = event.url.pathname.startsWith('/api/auth/');
	const privatePage = event.route.id?.startsWith('/(accounts)/');
	if (privatePage || oauth) {
		response.headers.set('Cache-Control', 'private, no-store');
		response.headers.set('X-Robots-Tag', 'noindex, nofollow');
	}
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set(
		'Referrer-Policy',
		// Native form posts need the same-origin Origin header for CSRF checks.
		oauth ? 'no-referrer' : privatePage ? 'same-origin' : 'strict-origin-when-cross-origin'
	);
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	if (!dev) {
		response.headers.set(
			'Content-Security-Policy',
			"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
		);
	}
	return response;
};

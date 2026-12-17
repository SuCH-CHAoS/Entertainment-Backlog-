import { accountsEnabled, githubEnabled } from '#lib/server/auth/runtime.ts';
import type { LayoutServerLoad } from './$types';
import { cloudDevelopment } from '#lib/server/infrastructure/cloudflare.ts';
export const load: LayoutServerLoad = ({ url }) => ({
	enabled: accountsEnabled(url),
	github: githubEnabled(url),
	oauthError: url.searchParams.has('github') || url.searchParams.has('error'),
	cloud: cloudDevelopment()
});

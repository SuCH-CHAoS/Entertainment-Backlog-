import {
	databaseProbe,
	cloudDevelopment,
	checkStorage
} from '#lib/server/infrastructure/cloudflare.ts';
import { accountsEnabled, checkAccountStore, githubEnabled } from '#lib/server/auth/runtime.ts';
import { checkReadiness } from '#lib/core/use-cases/check-readiness.ts';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = async ({ setHeaders, url }) => {
	setHeaders({ 'Cache-Control': 'no-store' });
	const [result, storage, auth] = await Promise.all([
		checkReadiness(databaseProbe()),
		checkStorage(),
		checkAccountStore(url)
	]);
	return {
		database: result.checks.database,
		cloud: cloudDevelopment(),
		storage,
		auth,
		accounts: accountsEnabled(url),
		github: githubEnabled(url),
		checked: new Date().toISOString()
	};
};

import { env } from 'cloudflare:workers';
import { createD1Probe } from './database/d1-probe.ts';
import type { Settings } from '../auth/settings.ts';

// Optional bindings are absent from Wrangler's offline type generation.
export const runtime: typeof env & Settings & { FILES?: R2Bucket } = env;
export const cloudDevelopment = () => runtime.DATA_TARGET === 'cloud-development';

export async function checkStorage() {
	if (!cloudDevelopment() || !runtime.FILES) return 'unconfigured';
	try {
		// Check bucket access without listing, writing or fetching any user's files.
		await runtime.FILES.head('connectivity/' + crypto.randomUUID());
		return 'ok';
	} catch {
		return 'unavailable';
	}
}

// Hosting-specific composition stays outside framework-independent use cases.
export function databaseProbe() {
	return createD1Probe(env.DB);
}

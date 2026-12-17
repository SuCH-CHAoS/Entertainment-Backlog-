import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { parseEnv } from 'node:util';

const path = '.cloudflare/wrangler.json';
function settings() {
	try {
		const config = JSON.parse(readFileSync(path, 'utf8'));
		const vars = parseEnv(readFileSync('.cloudflare/.dev.vars', 'utf8'));
		const database = config.d1_databases?.find((item) => item.binding === 'DB');
		const bucket = config.r2_buckets?.find((item) => item.binding === 'FILES');
		if (
			config.vars?.DATA_TARGET === 'cloud-development' &&
			database?.remote === true &&
			database.database_id &&
			database.database_name === 'media-library-dev' &&
			bucket?.remote === true &&
			bucket.bucket_name === 'media-library-dev-files' &&
			vars.BETTER_AUTH_URL === 'http://127.0.0.1:8788' &&
			!vars.LOCAL_TEST_AUTH &&
			!vars.LOCAL_INBOX_KEY &&
			vars.BETTER_AUTH_SECRET?.length >= 32
		)
			return vars;
	} catch {
		// Avoid printing configuration values in parse errors.
	}
	throw new Error(
		'The preview requires the development D1 and private R2 remote bindings. See deployment/cloudflare/README.md.'
	);
}

// Keep Wrangler overrides out of this command so a local database cannot be selected by mistake.
if (process.argv.length !== 2)
	throw new Error('This preview does not accept extra Wrangler flags.');
const vars = settings();
if (
	!vars.GITHUB_CLIENT_ID?.trim() ||
	!vars.GITHUB_CLIENT_SECRET?.trim() ||
	!vars.GITHUB_USERNAME?.trim()
) {
	console.log(
		'GitHub OAuth settings are incomplete in .cloudflare/.dev.vars. Check the setup guide before signing in.'
	);
}
console.log('Starting the private Cloudflare preview at http://127.0.0.1:8788/status');
const result = spawnSync(
	process.execPath,
	[
		'node_modules/wrangler/bin/wrangler.js',
		'dev',
		'--config',
		path,
		'--ip',
		'127.0.0.1',
		'--port',
		'8788',
		'--show-interactive-dev-session=false',
		'--log-level',
		'error'
	],
	{ stdio: 'inherit', windowsHide: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } }
);
if (result.error) throw new Error('Unable to start the installed Wrangler CLI.');
process.exitCode = result.status ?? 1;

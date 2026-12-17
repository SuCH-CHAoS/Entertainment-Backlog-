import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Read metadata via the pinned Wrangler login. Never copy a token into project files.
const cli = resolve('node_modules/wrangler/bin/wrangler.js');
const destination = '.cloudflare/wrangler.json';
function wrangler(args, failure, account, json = true) {
	try {
		const stdout = execFileSync(process.execPath, [cli, ...args, ...(json ? ['--json'] : [])], {
			env: {
				...process.env,
				CI: 'true',
				WRANGLER_SEND_METRICS: 'false',
				WRANGLER_HIDE_BANNER: 'true',
				...(account ? { CLOUDFLARE_ACCOUNT_ID: account } : {})
			},
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'pipe'],
			windowsHide: true,
			timeout: 60000
		});
		return json ? JSON.parse(stdout) : stdout;
	} catch {
		// Wrangler output can contain private account information.
		throw new Error(failure);
	}
}

function connect() {
	const [database, bucket, ...extra] = process.argv.slice(2);
	if (
		!database ||
		!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(database) ||
		(bucket !== undefined && !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)) ||
		extra.length
	) {
		throw new Error(
			'Usage: npm run cloud:connect -- <existing-D1-name> [existing-private-R2-bucket]'
		);
	}

	const login = wrangler(
		['whoami'],
		'Cloudflare sign-in unavailable. Run npm run cloud:login first.'
	);
	const accounts = login.accounts ?? [];
	const account =
		process.env.CLOUDFLARE_ACCOUNT_ID ?? (accounts.length === 1 ? accounts[0].id : null);
	if (!login.loggedIn || !account || !accounts.some((item) => item.id === account)) {
		throw new Error(
			'Select one of your Cloudflare accounts via CLOUDFLARE_ACCOUNT_ID in this terminal.'
		);
	}

	const info = wrangler(
		['d1', 'info', database],
		'Could not verify the D1 database. Check its name and your access.',
		account
	);
	if (
		info.name !== database ||
		!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(info.uuid) ||
		!/[1-9a-f]/i.test(info.uuid)
	) {
		throw new Error('D1 did not return the requested name and a valid database ID.');
	}

	const previous = existsSync(destination) ? JSON.parse(readFileSync(destination, 'utf8')) : null;
	const previousBucket = previous?.r2_buckets?.[0]?.bucket_name;
	if (
		previous &&
		(previous.account_id !== account ||
			previous.d1_databases[0].database_id !== info.uuid ||
			(previousBucket && previousBucket !== bucket))
	) {
		throw new Error(
			'This project already points at different resources. Review .cloudflare/wrangler.json before switching.'
		);
	}
	const [read] = wrangler(
		[
			'd1',
			'execute',
			info.uuid,
			'--remote',
			'--command',
			"SELECT count(*) AS present FROM sqlite_schema WHERE type = 'table' AND name IN ('user','account','session','verification','auth_window')"
		],
		'The remote D1 schema check failed. Verify database read access.',
		account
	);
	if (!read?.success || !Number.isInteger(read.results?.[0]?.present))
		throw new Error('Unexpected D1 read response.');
	console.log('Remote D1 responded. Account tables present: ' + read.results[0].present + ' of 5.');

	if (bucket) {
		const failure =
			'Could not verify the private bucket. Check the R2 subscription, bucket name and permissions.';
		const devUrl = wrangler(['r2', 'bucket', 'dev-url', 'get', bucket], failure, account, false);
		const domains = wrangler(['r2', 'bucket', 'domain', 'list', bucket], failure, account, false);
		if (
			!devUrl.includes('Public access via the r2.dev URL is disabled.') ||
			!domains.includes('There are no custom domains connected to this bucket.')
		) {
			throw new Error('Choose a private R2 bucket without a public URL or custom domains.');
		}
		console.log('R2 bucket verified. No public domain is enabled.');
	}

	const base = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
	const config = {
		...base,
		$schema: '../node_modules/wrangler/config-schema.json',
		account_id: account,
		main: '../' + base.main,
		assets: { ...base.assets, directory: '../' + base.assets.directory },
		vars: { DATA_TARGET: 'cloud-development' },
		d1_databases: [
			{
				binding: 'DB',
				database_name: database,
				database_id: info.uuid,
				remote: true,
				migrations_dir: '../migrations/cloud'
			}
		],
		r2_buckets: bucket ? [{ binding: 'FILES', bucket_name: bucket, remote: true }] : []
	};
	mkdirSync('.cloudflare', { recursive: true });
	if (!existsSync('.cloudflare/.dev.vars')) {
		writeFileSync(
			'.cloudflare/.dev.vars',
			[
				'BETTER_AUTH_SECRET=' + randomBytes(32).toString('hex'),
				'BETTER_AUTH_URL=http://127.0.0.1:8788',
				'EMAIL_DELIVERY=off',
				'GITHUB_CLIENT_ID=',
				'GITHUB_CLIENT_SECRET=',
				'GITHUB_USERNAME=',
				'RESEND_API_KEY=',
				'EMAIL_FROM=onboarding@resend.dev',
				'DEVELOPMENT_EMAIL=',
				''
			].join('\n'),
			{ flag: 'wx', mode: 0o600 }
		);
	}
	writeFileSync(destination, JSON.stringify(config, null, 2) + '\n', { mode: 0o600 });
	console.log(
		'Cloud development settings saved. No resources created, schema changes applied or site deployed.'
	);
}

try {
	connect();
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}

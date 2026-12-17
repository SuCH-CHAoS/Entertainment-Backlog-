import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

const path = '.dev.vars';
if (existsSync(path)) {
	const vars = parseEnv(readFileSync(path, 'utf8'));
	if (
		vars.LOCAL_TEST_AUTH !== 'enabled' ||
		(vars.BETTER_AUTH_SECRET?.length ?? 0) < 32 ||
		(vars.LOCAL_INBOX_KEY?.length ?? 0) < 32 ||
		vars.BETTER_AUTH_SECRET === vars.LOCAL_INBOX_KEY
	) {
		throw new Error(
			'Existing .dev.vars preserved. See the local account setup instructions in README.'
		);
	}
	console.log('Reusing the local account configuration.');
} else {
	const key = () => randomBytes(32).toString('hex');
	writeFileSync(
		path,
		['LOCAL_TEST_AUTH=enabled', 'BETTER_AUTH_SECRET=' + key(), 'LOCAL_INBOX_KEY=' + key(), ''].join(
			'\n'
		),
		{ flag: 'wx', mode: 0o600 }
	);
	console.log('Created a local-only .dev.vars. Restart the dev server to load it.');
}

import type { DatabaseProbe } from '../contracts/database-probe.ts';

export type Readiness = {
	status: 'ok' | 'unavailable';
	checks: { database: 'ok' | 'unavailable' };
};

export async function checkReadiness(probe: DatabaseProbe): Promise<Readiness> {
	try {
		if (await probe.check()) {
			return { status: 'ok', checks: { database: 'ok' } };
		}
	} catch {
		// Connection details and exceptions must not escape through the public probe.
	}
	return { status: 'unavailable', checks: { database: 'unavailable' } };
}

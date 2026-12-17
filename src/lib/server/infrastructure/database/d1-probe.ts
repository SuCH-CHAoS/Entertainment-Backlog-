import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import type { DatabaseProbe } from '#lib/core/contracts/database-probe.ts';

export function createD1Probe(binding: D1Database | undefined): DatabaseProbe {
	return {
		async check() {
			if (!binding) return false;
			const row = await drizzle(binding).get<{ ok: number }>(sql`SELECT 1 AS ok`);
			return row?.ok === 1;
		}
	};
}

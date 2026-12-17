import { checkReadiness } from '#lib/core/use-cases/check-readiness.ts';
import { databaseProbe } from '#lib/server/infrastructure/cloudflare.ts';

export async function GET() {
	const result = await checkReadiness(databaseProbe());
	return Response.json(result, {
		status: result.status === 'ok' ? 200 : 503,
		headers: { 'Cache-Control': 'no-store' }
	});
}

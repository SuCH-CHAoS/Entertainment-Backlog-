import { betterAuth } from 'better-auth/minimal';
import { accountOptions } from '../src/lib/server/auth/options';

// Loaded by the pinned schema CLI only. No account data or service credentials are required.
export const auth = betterAuth({
	...accountOptions(async () => {
		throw new Error('Schema generation cannot send mail');
	}),
	baseURL: 'http://localhost:5173',
	secret: crypto.randomUUID() + crypto.randomUUID()
});

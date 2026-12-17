import { username } from 'better-auth/plugins/username';
import { emailOTP } from 'better-auth/plugins/email-otp';
import type { BetterAuthOptions } from 'better-auth/minimal';

export const codeLifetime = 600;
export type Delivery = (message: { email: string; otp: string; type: string }) => Promise<void>;

// Schema generation and the Worker must see the same plugins and field definitions.
export function accountOptions(deliver: Delivery) {
	return {
		appName: 'Media Library',
		emailAndPassword: {
			enabled: true,
			minPasswordLength: 15,
			maxPasswordLength: 128,
			requireEmailVerification: true,
			autoSignIn: false,
			revokeSessionsOnPasswordReset: true
		},
		emailVerification: { sendOnSignUp: true, autoSignInAfterVerification: false },
		session: { cookieCache: { enabled: false }, expiresIn: 7 * 86400, updateAge: 86400 },
		user: {
			additionalFields: {
				publicId: {
					type: 'string',
					required: true,
					unique: true,
					input: false,
					defaultValue: () => crypto.randomUUID()
				},
				bio: { type: 'string', required: false }
			}
		},
		plugins: [
			username({ minUsernameLength: 3, maxUsernameLength: 30, immutableUsername: true }),
			emailOTP({
				otpLength: 8,
				expiresIn: codeLifetime,
				allowedAttempts: 3,
				storeOTP: 'hashed',
				disableSignUp: true,
				overrideDefaultEmailVerification: true,
				sendVerificationOTP: deliver
			})
		],
		logger: { disabled: true },
		telemetry: { enabled: false }
	} satisfies BetterAuthOptions;
}

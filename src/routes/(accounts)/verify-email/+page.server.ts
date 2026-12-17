import { accountAction, getEmail, emailError, invalid, notice } from '#lib/server/auth/forms.ts';
export const actions = {
	verify: accountAction('verify', async ({ auth, fields, headers }) => {
		const email = getEmail(fields);
		if (!email) return emailError();
		const otp = fields.get('otp')?.trim() ?? '';
		if (!/^\d{8}$/.test(otp)) return invalid('Enter your eight-digit verification code.', 'otp');
		await auth.api.verifyEmailOTP({ headers, body: { email, otp } });
		return notice('Email verified. You can now log in.');
	}),
	resend: accountAction('resend', async ({ auth, fields, headers }) => {
		const email = getEmail(fields);
		if (!email) return emailError();
		await auth.api.sendVerificationOTP({ headers, body: { email, type: 'email-verification' } });
		return notice('If the address is eligible, check your inbox for a new code.');
	})
};

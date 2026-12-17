import {
	accountAction,
	getEmail,
	emailError,
	invalid,
	notice,
	checkPassword
} from '#lib/server/auth/forms.ts';
export const actions = {
	request: accountAction('recovery', async ({ auth, fields, headers }) => {
		const email = getEmail(fields);
		if (!email) return emailError('request-email');
		await auth.api.requestPasswordResetEmailOTP({ headers, body: { email } });
		return notice('If a matching account exists, check your inbox for the reset code.');
	}),
	reset: accountAction('reset', async ({ auth, fields, headers }) => {
		const email = getEmail(fields);
		if (!email) return emailError();
		const otp = fields.get('otp')?.trim() ?? '';
		if (!/^\d{8}$/.test(otp)) return invalid('Enter your eight-digit reset code.', 'otp');
		const password = checkPassword(fields);
		if (typeof password !== 'string') return password;
		await auth.api.resetPasswordEmailOTP({ headers, body: { email, otp, password } });
		return notice('Password changed. Log in again with your new password.');
	})
};

import type { Delivery } from '../auth/options.ts';

type MailSettings = { sender: string; recipient: string; key: string };

export function resendDelivery(
	config: MailSettings,
	lifetime: number,
	request: typeof fetch = fetch
): Delivery {
	return async ({ email, otp, type }) => {
		const purpose =
			type === 'email-verification'
				? 'verify your email'
				: type === 'forget-password'
					? 'reset your password'
					: null;
		if (!purpose || !/^\d{8}$/.test(otp) || email !== config.recipient)
			throw new Error('Unsupported development message');
		const response = await request('https://api.resend.com/emails', {
			method: 'POST',
			redirect: 'error',
			signal: AbortSignal.timeout(10000),
			headers: {
				Authorization: 'Bearer ' + config.key,
				'Content-Type': 'application/json',
				'Idempotency-Key': crypto.randomUUID()
			},
			body: JSON.stringify({
				from: 'Media Library <' + config.sender + '>',
				to: [config.recipient],
				subject:
					type === 'email-verification'
						? 'Verify your Media Library email'
						: 'Reset your Media Library password',
				text:
					'Use this code to ' +
					purpose +
					' in Media Library: ' +
					otp +
					'\n\nIt expires in ' +
					lifetime / 60 +
					' minutes. Never share this code. If you did not request it, ignore this email.'
			})
		});
		if (!response.ok || !(await response.json<{ id?: string }>()).id)
			throw new Error('Unable to deliver account email');
	};
}

<script lang="ts">
	import type { PageProps } from './$types';
	import AccountPage from '#lib/components/accounts/AccountPage.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let { data, form }: PageProps = $props();
</script>

<AccountPage
	showInbox
	title="Verify email"
	intro="Enter the latest eight-digit verification code from your inbox. It expires in ten minutes."
	enabled={data.enabled}
	cloud={data.cloud}
	{form}
>
	<form method="POST" action="?/verify">
		<TextField
			id="email"
			aria-invalid={form?.field === 'email'}
			aria-describedby={form?.field === 'email' ? 'form-message' : undefined}
			value={form?.values.email ?? ''}
			name="email"
			label="Email"
			type="email"
			required
			maxlength={254}
			autocomplete="email"
		/>
		<TextField
			id="otp"
			aria-invalid={form?.field === 'otp'}
			aria-describedby={form?.field === 'otp' ? 'form-message' : undefined}
			name="otp"
			label="Verification code"
			inputmode="numeric"
			pattern={'[0-9]{8}'}
			maxlength={8}
			autocomplete="one-time-code"
			required
		/>
		<div class="button-row">
			<Button type="submit">Verify email</Button><Button
				type="submit"
				variant="secondary"
				formaction="?/resend"
				formnovalidate
			>
				Resend code
			</Button>
		</div>
	</form>
	<nav class="account-links" aria-label="Account options">
		<a href="/login">Log in</a><a href="/signup">Create an account</a>
	</nav>
</AccountPage>

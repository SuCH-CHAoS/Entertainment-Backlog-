<script lang="ts">
	import type { PageProps } from './$types';
	import AccountPage from '#lib/components/accounts/AccountPage.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import PasswordPair from '#lib/components/accounts/PasswordPair.svelte';
	let { data, form }: PageProps = $props();
</script>

<AccountPage
	showInbox
	title="Reset password"
	intro="Get a reset code in your inbox. Enter it within ten minutes and choose a new password."
	enabled={data.enabled}
	cloud={data.cloud}
	{form}
>
	<form method="POST" action="?/request">
		<h2>01 / Request a code</h2>
		<TextField
			id="request-email"
			aria-invalid={form?.field === 'request-email'}
			aria-describedby={form?.field === 'request-email' ? 'form-message' : undefined}
			value={form?.values.email ?? ''}
			name="email"
			label="Account email"
			type="email"
			required
			maxlength={254}
			autocomplete="email"
		/>
		<Button type="submit" variant="secondary">Send reset code</Button>
	</form>
	<hr />
	<form method="POST" action="?/reset">
		<h2>02 / Choose a password</h2>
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
			label="Reset code"
			inputmode="numeric"
			pattern={'[0-9]{8}'}
			maxlength={8}
			autocomplete="one-time-code"
			required
		/>
		<PasswordPair field={form?.field} reset />
		<Button type="submit">Reset password</Button>
	</form>
	<nav class="account-links" aria-label="Account options"><a href="/login">Return to login</a></nav>
</AccountPage>

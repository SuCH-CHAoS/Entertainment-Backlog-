<script lang="ts">
	import type { PageProps } from './$types';
	import AccountPage from '#lib/components/accounts/AccountPage.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import PasswordPair from '#lib/components/accounts/PasswordPair.svelte';
	let { data, form }: PageProps = $props();
</script>

<AccountPage
	title="Join the library"
	intro="Choose a name for your corner of Media Library. Your profile starts private."
	enabled={data.enabled}
	cloud={data.cloud}
	{form}
>
	<form method="POST">
		<TextField
			id="username"
			aria-invalid={form?.field === 'username'}
			aria-describedby={form?.field === 'username' ? 'form-message' : undefined}
			value={form?.values.username ?? ''}
			name="username"
			label="Username"
			hint="3–30 letters, numbers, periods or underscores. Case doesn’t matter."
			minlength={3}
			maxlength={30}
			pattern={'[A-Za-z0-9._]{3,30}'}
			autocapitalize="none"
			required
			autocomplete="username"
		/>
		<TextField
			id="name"
			aria-invalid={form?.field === 'name'}
			aria-describedby={form?.field === 'name' ? 'form-message' : undefined}
			name="name"
			label="Display name"
			value={form?.values.name ?? ''}
			maxlength={60}
			required
			autocomplete="nickname"
		/>
		<TextField
			id="email"
			aria-invalid={form?.field === 'email'}
			aria-describedby={form?.field === 'email' ? 'form-message' : undefined}
			value={form?.values.email ?? ''}
			name="email"
			label="Email"
			type="email"
			placeholder={data.cloud ? undefined : 'sam@example.test'}
			required
			maxlength={254}
			autocomplete="email"
		/>
		<PasswordPair field={form?.field} />
		<p class="small-note">
			Read the <a href="/terms">preview terms</a> and <a href="/privacy">privacy information</a> before
			registering.
		</p>
		<Button type="submit">Create account →</Button>
	</form>
	<nav class="account-links" aria-label="Account options">
		<a href="/login">Already a member? Log in</a><a href="/verify-email">Verify email</a>
	</nav>
</AccountPage>

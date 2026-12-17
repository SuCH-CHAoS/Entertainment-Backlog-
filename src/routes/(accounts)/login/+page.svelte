<script lang="ts">
	import type { PageProps } from './$types';
	import AccountPage from '#lib/components/accounts/AccountPage.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import CheckboxField from '#lib/components/ui/CheckboxField.svelte';
	let { data, form }: PageProps = $props();
</script>

<AccountPage
	title="Log in"
	intro={data.github
		? 'Sign in with the GitHub account connected to this private library.'
		: data.cloud && !data.enabled
			? 'This private preview is available to its owner.'
			: 'Pick up where you left off. Use your username or the email you verified.'}
	enabled={data.enabled || data.github}
	github={data.github}
	cloud={data.cloud}
	{form}
>
	{#if data.github}
		{#if data.oauthError}<p class="result problem" role="alert">
				GitHub sign-in failed. Check the connected account and its verified email, then try again.
			</p>{/if}
		<a class="ui-button ui-button--primary" href="/api/auth/github" rel="external">
			Continue with GitHub →
		</a>
	{/if}
	{#if data.enabled}
		<form method="POST">
			<TextField
				id="identity"
				aria-invalid={form?.field === 'identity'}
				aria-describedby={form?.field === 'identity' ? 'form-message' : undefined}
				value={form?.values.identity ?? ''}
				name="identity"
				label="Email or username"
				required
				maxlength={254}
				autocapitalize="none"
				autocomplete="username"
			/>
			<TextField
				id="password"
				name="password"
				type="password"
				label="Password"
				required
				maxlength={128}
				autocomplete="current-password"
			/>
			<CheckboxField
				id="remember"
				name="remember"
				label="Remember me on this device"
				hint="Leave this off on a shared computer."
			/>
			<Button type="submit">Log in →</Button>
		</form>
		<nav class="account-links" aria-label="Account options">
			<a href="/forgot-password">Forgot password?</a><a href="/verify-email">Verify email</a><a
				href="/signup"
			>
				Create an account
			</a>
		</nav>
	{/if}
</AccountPage>

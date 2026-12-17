<script lang="ts">
	import TextField from '#lib/components/ui/TextField.svelte';
	let { reset = false, field }: { reset?: boolean; field?: string } = $props();
</script>

<TextField
	id="password"
	type="password"
	label={reset ? 'New password' : 'Password'}
	name="password"
	hint="Use 15 to 128 characters."
	minlength={15}
	maxlength={128}
	required
	autocomplete="new-password"
	aria-invalid={field === 'password'}
	aria-describedby={field === 'password' ? 'form-message' : undefined}
/>
<TextField
	id="confirm"
	type="password"
	label="Confirm password"
	name="confirm"
	maxlength={128}
	required
	autocomplete="new-password"
	aria-invalid={field === 'confirm'}
	aria-describedby={field === 'confirm' ? 'form-message' : undefined}
/>

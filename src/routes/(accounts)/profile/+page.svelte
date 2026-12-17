<script lang="ts">
	import type { PageProps } from './$types';
	import AccountPage from '#lib/components/accounts/AccountPage.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let { data, form }: PageProps = $props();
</script>

<AccountPage
	title="Your profile"
	intro="This page is private. Only you can view and edit your details."
	enabled={true}
	github={data.github}
	cloud={data.cloud}
	{form}
>
	{#if data.cloud}<p><a href="/library">Open my library →</a></p>{/if}
	<div class="identity">
		<span class="monogram" aria-hidden="true">
			{Array.from(data.profile.name)[0]?.toUpperCase()}
		</span>
		<div>
			<h2>{data.profile.name}</h2>
			<p>@{data.profile.username}</p>
		</div>
	</div>
	<dl>
		<dt>Verified email</dt>
		<dd>{data.profile.email}</dd>
		<dt>Public ID</dt>
		<dd>{data.profile.publicId}</dd>
	</dl>
	<form method="POST" action="?/save">
		<TextField
			id="name"
			aria-invalid={form?.field === 'name'}
			aria-describedby={form?.field === 'name' ? 'form-message' : undefined}
			name="name"
			label="Display name"
			value={data.profile.name}
			required
			maxlength={60}
			autocomplete="nickname"
		/>
		<div class="field">
			<label class="field__label" for="bio">Biography (optional)</label><textarea
				class="field__control"
				id="bio"
				aria-invalid={form?.field === 'bio'}
				aria-describedby={form?.field === 'bio' ? 'form-message' : 'bio-note'}
				name="bio"
				maxlength="500"
				rows="4"
				value={data.profile.bio}></textarea>
			<p class="field__hint" id="bio-note">Up to 500 characters.</p>
		</div>
		<Button type="submit">Save changes</Button>
	</form>
	<hr />
	<form method="POST" action="?/logout">
		<Button type="submit" variant="secondary">Log out</Button>
	</form>
</AccountPage>

<style>
	.identity {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.identity h2,
	.identity p {
		margin: 0;
	}
	.monogram {
		display: grid;
		place-items: center;
		flex: none;
		width: 3.5rem;
		height: 3.5rem;
		background: var(--lime);
		border: 2px solid;
		font: 700 1.8rem var(--font-label);
	}
	dl {
		margin-block: 1.5rem;
	}
	dt {
		font-weight: bold;
		font-size: var(--text-small);
	}
	dd {
		margin: 0 0 0.75rem;
		overflow-wrap: anywhere;
	}
	textarea {
		resize: vertical;
	}
</style>

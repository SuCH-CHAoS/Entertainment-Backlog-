<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import StatusPanel from '#lib/components/ui/StatusPanel.svelte';
	let {
		title,
		intro,
		enabled,
		cloud,
		github = false,
		form,
		children,
		showInbox = false
	}: {
		title: string;
		intro: string;
		enabled: boolean;
		cloud: boolean;
		github?: boolean;
		showInbox?: boolean;
		form: { message: string; success: boolean; field?: string } | null;
		children: Snippet;
	} = $props();
</script>

<svelte:head><title>{title} — Media Library</title></svelte:head>
<div class="account-page wrap">
	<header>
		<p class="eyebrow">
			<span class="square"></span> MEMBER DESK / {cloud ? 'CLOUD DEVELOPMENT' : 'LOCAL EDITION'}
		</p>
		<h1>{title}</h1>
		<p class="intro">{intro}</p>
		{#if enabled}<div class="test-note">
				{#if github}
					<strong>Private access</strong>
					<p>GitHub verifies your identity. Your library stays private in Cloudflare D1.</p>
				{:else if cloud}
					<strong>Private cloud preview</strong>
					<p>
						Use the email configured for this preview and a unique password. Cloudflare D1 stores
						your account. Resend delivers codes to your email.
					</p>
				{:else}
					<strong>Test accounts only</strong>
					<p>
						Use a fictional address ending in .test and a unique test password. No email leaves this
						computer.
					</p>
					{#if showInbox}<details>
							<summary>Where do I find my code?</summary>
							<p>
								Run <code>npm run auth:inbox</code> in the project folder. Open the text file it names
								and use the newest code for this address. Delete the file after use.
							</p>
						</details>{/if}
				{/if}
			</div>{/if}
	</header>
	<div class="account-sheet">
		{#if enabled}
			{#if form}<p id="form-message" class="result" class:problem={!form.success} role="status">
					{#if form.field}<a href={'#' + form.field}>{form.message}</a>{:else}{form.message}{/if}
				</p>{/if}
			{@render children()}
		{:else}
			<StatusPanel
				kind="empty"
				title={cloud && page.url.pathname === '/login'
					? 'GitHub setup is pending'
					: 'Email accounts are closed on this preview.'}
				description={cloud
					? page.url.pathname === '/login'
						? 'The preview needs the owner’s GitHub OAuth app settings. Email sign-in is off.'
						: 'Use the login page to check GitHub access.'
					: 'Registration and sign-in require a configured development environment. You can still explore the project.'}
			>
				{#snippet actions()}<a
						href={cloud ? (page.url.pathname === '/login' ? '/status' : '/login') : '/'}
					>
						{cloud
							? page.url.pathname === '/login'
								? 'Check service status'
								: 'Go to login'
							: 'Explore Media Library'}
					</a>{/snippet}
			</StatusPanel>
		{/if}
	</div>
</div>

<style>
	.account-sheet :global(hr) {
		margin: 2rem 0;
		border: 0;
		border-top: 1px solid var(--ink);
	}
	.account-page {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
		gap: clamp(2rem, 7vw, 7rem);
		padding-block: clamp(2.5rem, 6vw, 5rem);
		align-items: start;
	}
	h1 {
		text-transform: uppercase;
		font-size: clamp(3rem, 6vw, 5.75rem);
	}
	.test-note {
		max-width: 26rem;
		margin-top: 2rem;
		padding: 1rem 1.3rem;
		background: var(--lime);
		border: 2px solid;
		font-size: 0.9rem;
	}
	.test-note p {
		margin: 4px 0 0;
	}
	.test-note summary {
		font-weight: bold;
		cursor: pointer;
		padding-block: 0.75rem;
	}
	.account-sheet {
		padding: clamp(1rem, 3vw, 2.4rem);
		background: var(--surface);
		border: 2px solid;
		box-shadow: 6px 6px var(--ink);
		margin-right: 6px;
	}
	.result {
		padding: 1rem;
		background: var(--lime);
		border-left: 4px solid var(--ink);
		font-weight: bold;
	}
	.problem {
		color: var(--danger);
		background: var(--danger-surface);
		border-color: currentColor;
	}
	.account-sheet :global(form) {
		display: grid;
		gap: 1rem;
		grid-template-columns: minmax(0, 1fr);
	}
	.account-sheet :global(.ui-button) {
		justify-self: start;
	}
	.account-sheet :global(p:last-child) {
		margin-bottom: 0;
	}
	.account-sheet :global(a) {
		color: var(--link);
		font-weight: bold;
	}
	.account-sheet :global(h2) {
		font-size: 1.75rem;
	}
	.account-sheet :global(.account-links) {
		margin-top: 1.75rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rule);
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.25rem;
		font-size: 0.9rem;
	}
	.account-sheet :global(.account-links a) {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}
	@media (max-width: 760px) {
		.account-page {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.5rem;
		}
		.test-note {
			margin-top: 1rem;
		}
	}
</style>

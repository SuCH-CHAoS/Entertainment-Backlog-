<script lang="ts">
	import { page } from '$app/state';
	import ActionLink from '#lib/components/ui/ActionLink.svelte';
	import StatusPanel from '#lib/components/ui/StatusPanel.svelte';
	const notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Page not found' : 'Page unavailable'} — Media Library</title>
</svelte:head>
<div class="wrap error-page">
	<p class="eyebrow">{page.status} / LET'S GET YOU BACK</p>
	<h1>{notFound ? 'PAGE NOT FOUND.' : 'PAGE UNAVAILABLE.'}</h1>
	<StatusPanel
		kind="error"
		title={notFound ? 'This address has no page.' : 'This page could not be opened.'}
		description={notFound
			? 'Check the address, or head back to Media Library.'
			: 'Please try again in a moment, or return to the homepage.'}
	>
		{#snippet actions()}<ActionLink href="/">Return to Media Library</ActionLink>{/snippet}
	</StatusPanel>
</div>

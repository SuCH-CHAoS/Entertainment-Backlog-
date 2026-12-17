<script lang="ts">
	import EditorialPage from '#lib/components/layout/EditorialPage.svelte';
	import ActionLink from '#lib/components/ui/ActionLink.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<EditorialPage label="BEHIND THE LIBRARY" title="About the creator">
	{#if data.image}<img src={data.image} alt="" width="160" height="160" />{/if}
	{#if data.name}<h2>{data.name}</h2>{/if}
	<p>
		Media Library is an independent project. Its creator wanted a single home for game backlogs,
		movie lists and half-finished series, with room for the way each person organizes them.
	</p>
	{#if data.bio}<p>{data.bio}</p>{/if}
	{#if data.website}<a href={data.website} rel="noreferrer">{data.website}</a>{/if}
	<h2>Why build it?</h2>
	<p>
		A friend recommends a movie. A new season gets announced. A game sits on a wishlist for years.
		Keeping up with all three shouldn’t mean maintaining three spreadsheets.
	</p>
	<p>
		The plan is to make the routine parts easier while leaving you in charge of your lists, notes
		and privacy.
	</p>
	<h2>Free for everyone</h2>
	<p>
		All features will be free. Optional donations support the project and never unlock extra access.
	</p>
	{#if data.support}<ActionLink href={data.support} rel="noreferrer">
			Buy Me a Coffee ↗
		</ActionLink>{/if}
</EditorialPage>

<script lang="ts">
	import CategoryChip, { type CategoryPalette } from './CategoryChip.svelte';

	interface Props {
		title: string;
		mediaType: string;
		releaseLabel: string;
		href?: string;
		category?: {
			label: string;
			icon?: string;
			palette?: CategoryPalette;
		};
	}

	let { title, mediaType, releaseLabel, href, category }: Props = $props();
</script>

<article class="media-card">
	<div class="media-card__cover" aria-hidden="true">
		<span class="media-card__cover-mark">M/L</span>
		<span class="media-card__cover-label">NO ARTWORK</span>
	</div>
	<div class="media-card__body">
		<p class="media-card__type">{mediaType}</p>
		<h3 class="media-card__title">
			{#if href}
				<a {href}>{title}</a>
			{:else}
				{title}
			{/if}
		</h3>
		<p class="media-card__release">{releaseLabel}</p>
		{#if category}
			<div class="media-card__category"><CategoryChip {...category} /></div>
		{/if}
	</div>
</article>

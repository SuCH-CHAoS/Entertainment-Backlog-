<script lang="ts">
	import type { Snippet } from 'svelte';
	let { label, title, children }: { label: string; title: string; children: Snippet } = $props();
</script>

<svelte:head><title>{title} — Media Library</title></svelte:head>
<div class="wrap story">
	<header>
		<p class="eyebrow"><span class="square"></span> {label}</p>
		<h1>{title}</h1>
	</header>
	<div class="copy">{@render children()}</div>
</div>

<style>
	.story {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
		gap: clamp(2rem, 6vw, 5rem);
		padding-block: clamp(3rem, 7vw, 6rem);
	}
	h1 {
		text-transform: uppercase;
		font-size: clamp(2.6rem, 6vw, 5.75rem);
	}
	.copy {
		max-width: 42rem;
		line-height: 1.75;
		border-top: 5px solid var(--blue);
		padding-top: 1.5rem;
	}
	.copy :global(h2) {
		font-size: clamp(1.7rem, 3vw, 2.25rem);
		margin: 2rem 0 1rem;
	}
	.copy :global(a:not(.ui-button)) {
		font-weight: 700;
		color: var(--link);
	}
	@media (max-width: 760px) {
		.story {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
		}
	}
</style>

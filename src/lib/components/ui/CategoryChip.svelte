<script module lang="ts">
	export type CategoryPalette = 'paper' | 'blue' | 'lime' | 'pink' | 'graphite';
</script>

<script lang="ts">
	interface Props {
		label: string;
		icon?: string;
		palette?: CategoryPalette;
	}

	let { label, icon, palette = 'paper' }: Props = $props();
</script>

<span class={`category-chip category-chip--${palette}`}>
	{#if icon}
		<span class="category-chip__icon" aria-hidden="true">{icon}</span>
	{/if}
	<span class="category-chip__label">{label}</span>
</span>

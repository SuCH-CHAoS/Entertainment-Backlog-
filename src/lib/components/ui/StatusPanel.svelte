<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		kind: 'empty' | 'loading' | 'error';
		title: string;
		description: string;
		heading?: 'h2' | 'h3';
		actions?: Snippet;
		announce?: boolean;
	}

	let { kind, title, description, heading = 'h2', actions, announce = false }: Props = $props();
	const labels = { empty: 'Empty', loading: 'Loading', error: 'Error' } as const;
	const markers = { empty: '[ ]', loading: '…', error: '!' } as const;
</script>

<div
	class={`status-panel status-panel--${kind}`}
	role={announce ? 'status' : undefined}
	aria-busy={kind === 'loading' && !announce ? true : undefined}
>
	<span class="status-panel__marker" aria-hidden="true">{markers[kind]}</span>
	<div class="status-panel__body">
		<p class="status-panel__label">{labels[kind]}</p>
		<svelte:element this={heading} class="status-panel__title">{title}</svelte:element>
		<p class="status-panel__description">{description}</p>
		{#if actions}
			<div class="status-panel__actions">{@render actions()}</div>
		{/if}
	</div>
</div>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import type { ActionVariant } from './control-types';

	type Props = Omit<HTMLButtonAttributes, 'children'> & {
		children: Snippet;
		variant?: ActionVariant;
		busy?: boolean;
	};

	let {
		children,
		variant = 'primary',
		busy = false,
		disabled = false,
		type = 'button',
		class: className,
		'aria-busy': ariaBusy,
		...attributes
	}: Props = $props();
</script>

<button
	{...attributes}
	{type}
	disabled={disabled || busy}
	aria-busy={busy || ariaBusy}
	class={['ui-button', `ui-button--${variant}`, className]}
>
	{@render children()}
</button>

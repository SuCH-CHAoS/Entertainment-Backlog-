<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import type { ActionVariant } from './control-types';

	type Props = Omit<HTMLAnchorAttributes, 'href' | 'children'> & {
		href: string;
		children: Snippet;
		variant?: ActionVariant;
	};

	let { href, children, variant = 'primary', class: className, ...attributes }: Props = $props();
</script>

<a {...attributes} {href} class={['ui-button', `ui-button--${variant}`, className]}>
	{@render children()}
</a>

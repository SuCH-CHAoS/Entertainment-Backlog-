<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import { describedBy, type FieldDescription } from './control-types';

	type Props = Omit<HTMLSelectAttributes, 'id' | 'value' | 'children' | 'multiple'> &
		FieldDescription & {
			value?: string;
			children: Snippet;
		};

	let {
		id,
		label,
		hint,
		error,
		value = $bindable(''),
		children,
		class: className,
		'aria-describedby': ariaDescribedBy,
		'aria-invalid': ariaInvalid,
		...attributes
	}: Props = $props();

	const description = $derived(
		describedBy(ariaDescribedBy, hint && `${id}-hint`, error && `${id}-error`)
	);
</script>

<div class={['field', error && 'field--error']}>
	<label class="field__label" for={id}>{label}</label>
	<select
		{...attributes}
		{id}
		bind:value
		class={['field__control', className]}
		aria-describedby={description}
		aria-invalid={error ? true : ariaInvalid}
	>
		{@render children()}
	</select>
	{#if hint}
		<p class="field__hint" id={`${id}-hint`}>{hint}</p>
	{/if}
	{#if error}
		<p class="field__error" id={`${id}-error`}>{error}</p>
	{/if}
</div>

<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { describedBy, type FieldDescription } from './control-types';

	type Props = Omit<HTMLInputAttributes, 'id' | 'type' | 'value' | 'children'> &
		FieldDescription & {
			type?: 'text' | 'search' | 'email' | 'password' | 'tel' | 'url';
			value?: string;
		};

	let {
		id,
		label,
		hint,
		error,
		type = 'text',
		value = $bindable(''),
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
	<input
		{...attributes}
		{id}
		{type}
		bind:value
		class={['field__control', className]}
		aria-describedby={description}
		aria-invalid={error ? true : ariaInvalid}
	/>
	{#if hint}
		<p class="field__hint" id={`${id}-hint`}>{hint}</p>
	{/if}
	{#if error}
		<p class="field__error" id={`${id}-error`}>{error}</p>
	{/if}
</div>

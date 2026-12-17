<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { describedBy, type FieldDescription } from './control-types';

	type Props = Omit<HTMLInputAttributes, 'id' | 'type' | 'checked' | 'children'> &
		FieldDescription & {
			checked?: boolean;
		};

	let {
		id,
		label,
		hint,
		error,
		checked = $bindable(false),
		class: className,
		'aria-describedby': ariaDescribedBy,
		'aria-invalid': ariaInvalid,
		...attributes
	}: Props = $props();

	const description = $derived(
		describedBy(ariaDescribedBy, hint && `${id}-hint`, error && `${id}-error`)
	);
</script>

<div class={['field', 'checkbox-field', error && 'field--error']}>
	<label class="field__label checkbox-field__label" for={id}>
		<input
			{...attributes}
			{id}
			type="checkbox"
			bind:checked
			class={['field__control', 'checkbox-field__control', className]}
			aria-describedby={description}
			aria-invalid={error ? true : ariaInvalid}
		/>
		<span class="checkbox-field__text">{label}</span>
	</label>
	{#if hint}
		<p class="field__hint" id={`${id}-hint`}>{hint}</p>
	{/if}
	{#if error}
		<p class="field__error" id={`${id}-error`}>{error}</p>
	{/if}
</div>

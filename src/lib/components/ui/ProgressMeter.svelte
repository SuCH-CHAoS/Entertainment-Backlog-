<script lang="ts">
	interface Props {
		label: string;
		value?: number;
		max?: number;
		unit?: string;
		indeterminate?: boolean;
	}

	let { label, value = 0, max = 100, unit, indeterminate = false }: Props = $props();
	const safeMax = $derived(Number.isFinite(max) && max > 0 ? max : 1);
	const safeValue = $derived(Number.isFinite(value) ? Math.min(safeMax, Math.max(0, value)) : 0);
	const unitSuffix = $derived(unit ? ` ${unit}` : '');
	const count = $derived(
		indeterminate ? 'Progress unknown' : `${safeValue} / ${safeMax}${unitSuffix}`
	);
	const valueText = $derived(
		indeterminate ? 'Progress unknown' : `${safeValue} of ${safeMax}${unitSuffix}`
	);
</script>

<div class="progress-meter">
	<div class="progress-meter__summary">
		<span class="progress-meter__label">{label}</span>
		<span class="progress-meter__count">{count}</span>
	</div>
	<progress
		class="progress-meter__track"
		class:progress-meter__track--indeterminate={indeterminate}
		aria-label={label}
		aria-valuetext={valueText}
		max={safeMax}
		value={indeterminate ? undefined : safeValue}
	>
		{count}
	</progress>
</div>

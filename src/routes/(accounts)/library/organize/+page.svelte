<script lang="ts">
	import type { PageProps } from './$types';
	import { colors, types, labels } from '#lib/core/library.ts';
	import TextField from '#lib/components/ui/TextField.svelte';
	import SelectField from '#lib/components/ui/SelectField.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import CategoryChip from '#lib/components/ui/CategoryChip.svelte';
	let { data, form }: PageProps = $props();
	const row = $derived(data.selected);
	const category = $derived(data.kind === 'category');
	const draft = $derived(form && !form.draft.op ? form.draft : null);
</script>

<svelte:head><title>{category ? 'Categories' : 'Collections'} — Media Library</title></svelte:head>
<header class="lib-title">
	<p class="eyebrow">PERSONAL INDEX / ORGANIZE</p>
	<h1>{category ? 'Categories' : 'Collections'}</h1>
	<p>
		{category
			? 'Classify titles your way. A title can have several categories.'
			: 'Group related titles from any media type together.'}
	</p>
</header>
{#if form?.message}<p class="lib-error" role="alert">{form.message}</p>{/if}
<div class="lib-edit organize">
	<form
		method="POST"
		action={'?/save&kind=' + data.kind + (row ? '&edit=' + row.id : '')}
		class="lib-panel"
	>
		<h2>{row ? 'Edit' : 'New'} {data.kind}</h2>
		<input type="hidden" name="kind" value={data.kind} />
		{#if row}<input type="hidden" name="id" value={row.id} /><input
				type="hidden"
				name="revision"
				value={draft?.revision ?? row.revision}
			/>{/if}
		<TextField
			name="name"
			id="name"
			label="Name"
			required
			maxlength={60}
			value={draft?.name ?? row?.name ?? ''}
		/>
		<label class="field">
			<span class="field__label">Description</span><textarea
				rows="3"
				maxlength="400"
				name="description"
				class="field__control"
				value={draft?.description ?? row?.description ?? ''}></textarea>
		</label>
		<div class="lib-pair">
			<SelectField
				id="color"
				name="color"
				label="Color"
				value={draft?.color ?? row?.color ?? 'blue'}
			>
				{#each colors as color}<option value={color}>{color}</option>{/each}
			</SelectField>
			<TextField
				id="icon"
				name="icon"
				label="Icon or symbol"
				maxlength={8}
				placeholder="★"
				value={draft?.icon ?? row?.icon ?? ''}
			/>
		</div>
		{#if category}
			<fieldset>
				<legend>Allow these media types</legend>
				{#each types as type}<label class="lib-check">
						<input
							type="checkbox"
							name="scope"
							value={type}
							checked={draft ? form?.scope.includes(type) : (row?.scope.includes(type) ?? true)}
						/>{labels[type]}
					</label>{/each}
			</fieldset>
		{/if}
		<div class="button-row">
			<Button type="submit">{row ? 'Save changes' : 'Create ' + data.kind}</Button>{#if row}<a
					href={'/library/organize?kind=' + data.kind}
				>
					Cancel
				</a>{/if}
		</div>
	</form>
	<div class="lib-stack">
		{#each data.groups as group, i (group.id)}
			<section class="lib-panel">
				<h2>
					<a href={'/library?group=' + group.id}>
						<CategoryChip label={group.name} icon={group.icon} palette={group.color} />
					</a>
				</h2>
				{#if group.description}<p>{group.description}</p>{/if}
				<small>
					{group.count}
					{group.count === 1 ? 'title' : 'titles'} · {group.scope.length === 5
						? 'All media'
						: group.scope.map((t) => labels[t]).join(', ')}
				</small>
				<form method="POST" action={'?/manage&kind=' + data.kind}>
					<input type="hidden" name="id" value={group.id} /><input
						type="hidden"
						name="kind"
						value={group.kind}
					/>
					<input type="hidden" name="revision" value={group.revision} /><input
						type="hidden"
						name="count"
						value={group.count}
					/>
					<div class="button-row">
						<a href={'/library/organize?edit=' + group.id}>Edit</a>
						<button
							name="op"
							value="up"
							aria-label={'Move ' + group.name + ' up'}
							disabled={i === 0}
						>
							↑ Up
						</button>
						<button
							name="op"
							value="down"
							aria-label={'Move ' + group.name + ' down'}
							disabled={i === data.groups.length - 1}
						>
							↓ Down
						</button>
					</div>
					<details>
						<summary>Delete {data.kind}</summary>
						<p>
							This removes {group.count} assignments, including any archived titles. All titles and their
							notes will stay in your library.
						</p>
						<label class="lib-check">
							<input type="checkbox" name="confirm" value="yes" /> Confirm removal of {group.name}
						</label>
						<Button name="op" value="delete" variant="secondary" type="submit">
							Delete {data.kind}
						</Button>
					</details>
				</form>
			</section>
		{:else}<p class="lib-panel">
				No {category ? 'categories' : 'collections'} yet. Create one, then select it when adding or editing
				a title.
			</p>{/each}
	</div>
</div>

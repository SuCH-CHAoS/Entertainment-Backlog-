<script lang="ts">
	import type { PageProps } from './$types';
	import { labels, types, units, ownerships, kinds } from '#lib/core/library.ts';
	import TextField from '#lib/components/ui/TextField.svelte';
	import SelectField from '#lib/components/ui/SelectField.svelte';
	import CategoryChip from '#lib/components/ui/CategoryChip.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	let { data, form }: PageProps = $props();
	const row = $derived(data.entry);
	const type = $derived(data.type);
	const episodic = $derived(units[type] === 'episodes');
	const selected = $derived(form?.groups ?? row?.groups ?? []);
	function value(key: string) {
		const item = row as Record<string, unknown> | null;
		return form?.draft[key] ?? String(item?.[key] ?? '');
	}
</script>

<svelte:head><title>{row?.title ?? 'Add title'} — Media Library</title></svelte:head>
<header class="lib-title">
	<p class="eyebrow">MANUAL CATALOG / {labels[type]}</p>
	<h1>{row?.title ?? 'Add a title'}</h1>
</header>
{#if !row}
	<nav class="lib-switch" aria-label="Choose a media type before entering details">
		{#each types as choice}<a
				aria-current={choice === type ? 'page' : undefined}
				href={'/library/new?type=' + choice}
			>
				{labels[choice]}
			</a>{/each}
	</nav>
	<p class="field__hint">Choose a type first. Switching types starts a new form.</p>
{/if}
{#if form?.message}<p role="alert" class="lib-error">{form.message}</p>{/if}
<form
	method="POST"
	action={'?/save&type=' + type + (row?.archived ? '&archived=1' : '')}
	class="lib-edit"
>
	<input type="hidden" name="type" value={type} />
	{#if row}<input type="hidden" name="revision" value={form?.draft.revision ?? row.revision} />{/if}
	<div class="lib-stack">
		<section class="lib-panel">
			<h2>01 / Title details</h2>
			<TextField
				id="title"
				name="title"
				label="Title (required)"
				required
				maxlength={180}
				value={value('title')}
			/>
			<div class="lib-pair">
				<TextField id="genre" name="genre" label="Genre" maxlength={240} value={value('genre')} />
				<TextField
					id="release"
					name="release"
					label="Release date"
					hint="Year, YYYY-MM or YYYY-MM-DD"
					maxlength={10}
					value={value('release')}
				/>
				<TextField
					id="edition"
					name="edition"
					label="Edition"
					maxlength={240}
					value={value('edition')}
				/>
				<TextField
					id="region"
					name="region"
					label="Region"
					maxlength={80}
					value={value('region')}
				/>
			</div>
			<label class="field">
				<span class="field__label">Description</span><textarea
					class="field__control"
					name="description"
					rows="3"
					maxlength="3000"
					value={value('description')}></textarea>
			</label>
			<details open={!!row || !!form}>
				<summary>Credits, artwork and links</summary>
				<div class="lib-stack">
					{#if type === 'game'}
						<TextField
							id="platform"
							name="platform"
							label="Platforms"
							maxlength={240}
							value={value('platform')}
						/>
						<TextField
							id="developer"
							name="developer"
							label="Developers"
							maxlength={240}
							value={value('developer')}
						/>
						<TextField
							id="publisher"
							name="publisher"
							label="Publishers"
							maxlength={240}
							value={value('publisher')}
						/>
					{:else}
						<TextField
							id="director"
							name="director"
							label="Directors"
							maxlength={240}
							value={value('director')}
						/>
						<TextField id="cast" name="cast" label="Cast" maxlength={800} value={value('cast')} />
					{/if}
					<TextField
						id="studio"
						name="studio"
						label="Studios"
						maxlength={240}
						value={value('studio')}
					/>
					{#if episodic}<TextField
							id="airing"
							name="airing"
							label="Airing details"
							maxlength={240}
							value={value('airing')}
						/>{/if}
					<TextField
						id="link"
						name="link"
						type="url"
						label="External link (HTTPS)"
						maxlength={1024}
						value={value('link')}
					/>
					{#if row?.link}<a href={row.link} rel="noreferrer">Visit linked page ↗</a>{/if}
					<TextField
						id="artwork"
						name="artwork"
						type="url"
						label="Artwork link (HTTPS)"
						hint="External artwork loads only when you open it."
						maxlength={1024}
						value={value('artwork')}
					/>
					{#if row?.artwork}<a href={row.artwork} rel="noreferrer">View artwork ↗</a>{/if}
				</div>
			</details>
		</section>
		<section class="lib-panel">
			<h2>02 / Personal log</h2>
			<div class="lib-pair">
				<TextField
					id="rating"
					label="Rating out of 10"
					name="rating"
					inputmode="decimal"
					hint="0–10, or leave unrated"
					value={value('rating')}
				/>
				{#if episodic}<TextField
						id="season"
						name="season"
						inputmode="numeric"
						label="Season"
						value={value('season')}
					/>{/if}
				<TextField
					id="progress"
					name="progress"
					label={type === 'game'
						? 'Hours played'
						: type === 'movie'
							? 'Minutes watched'
							: 'Episodes watched'}
					inputmode={type === 'game' ? 'decimal' : 'numeric'}
					value={value('progress')}
				/>
				<TextField
					id="total"
					name="total"
					label={type === 'game'
						? 'Hours goal'
						: type === 'movie'
							? 'Runtime in minutes'
							: 'Episodes this season'}
					inputmode={type === 'game' ? 'decimal' : 'numeric'}
					value={value('total')}
				/>
			</div>
			<label class="lib-check">
				<input
					type="checkbox"
					name="completed"
					checked={form ? form.draft.completed === 'on' : row?.completed}
				/> Mark as completed
			</label>
			<TextField
				id="tags"
				name="tags"
				label="Personal tags"
				maxlength={500}
				value={value('tags')}
				hint="Separate tags with commas."
			/>
			<label class="field">
				<span class="field__label">Private notes</span><textarea
					class="field__control"
					name="notes"
					rows="5"
					maxlength="5000"
					value={value('notes')}></textarea>
			</label>
		</section>
	</div>
	<div class="lib-stack">
		<section class="lib-panel">
			<h2>03 / Ownership</h2>
			<SelectField id="ownership" name="ownership" label="Access" value={value('ownership')}>
				{#each ownerships as option}<option value={option}>{option || 'Unspecified'}</option>{/each}
			</SelectField>
			<TextField
				id="store"
				name="store"
				label="Store or service"
				maxlength={120}
				value={value('store')}
			/>
		</section>
		<section class="lib-panel">
			<h2>04 / Organize</h2>
			{#each kinds as kind}
				<fieldset>
					<legend>{kind === 'category' ? 'Categories' : 'Collections'}</legend>
					{#each data.groups.filter((g) => g.kind === kind && g.scope.includes(type)) as group}
						<label class="lib-check">
							<input
								type="checkbox"
								name="group"
								value={group.id}
								checked={selected.includes(group.id)}
							/><CategoryChip label={group.name} icon={group.icon} palette={group.color} />
						</label>
					{:else}<p class="field__hint">None available for this type yet.</p>{/each}
					<a href={'/library/organize?kind=' + kind} target="_blank" rel="noopener">
						Manage in a new tab ↗
					</a>
				</fieldset>
			{/each}
			<p class="field__hint">Save before reloading to see new groups.</p>
		</section>
		<div class="button-row">
			<Button type="submit">{row ? 'Save changes' : 'Add to library'} →</Button><a
				href={row?.archived ? '/library?archived=1' : '/library'}
			>
				Cancel
			</a>
		</div>
	</div>
</form>
{#if row}
	<form method="POST" action="?/archive" class="lib-archive">
		<input type="hidden" name="revision" value={row.revision} />
		<Button type="submit" variant="secondary" name="archive" value={row.archived ? 'no' : 'yes'}>
			{row.archived ? 'Restore to library' : 'Move to archive'}
		</Button>
		<span>Archiving keeps your notes and groups. You can restore the title later.</span>
	</form>
{/if}

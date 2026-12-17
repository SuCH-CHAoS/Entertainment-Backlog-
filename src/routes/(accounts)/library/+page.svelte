<script lang="ts">
	import type { PageProps } from './$types';
	import { types, labels, units } from '#lib/core/library.ts';
	import ActionLink from '#lib/components/ui/ActionLink.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import SelectField from '#lib/components/ui/SelectField.svelte';
	import CategoryChip from '#lib/components/ui/CategoryChip.svelte';
	import ProgressMeter from '#lib/components/ui/ProgressMeter.svelte';
	import StatusPanel from '#lib/components/ui/StatusPanel.svelte';
	let { data }: PageProps = $props();
	const f = $derived(data.filter);
	function link(changes: Record<string, string>) {
		const params = new URLSearchParams({
			q: f.q,
			type: f.type,
			group: f.group,
			order: f.order,
			view: f.view,
			archived: f.archived ? '1' : '0',
			page: String(f.page),
			...changes
		});
		return '/library?' + params;
	}
	const filtered = $derived(!!(f.q || f.type || f.group || f.page > 1));
</script>

<svelte:head><title>{f.archived ? 'Archive' : 'My library'} — Media Library</title></svelte:head>
<header class="lib-banner">
	<div>
		<p class="eyebrow">PERSONAL INDEX / PRIVATE</p>
		<h1>{f.archived ? 'Archive' : 'My library'}</h1>
	</div>
	<div class="lib-number">
		<b>{String(data.count).padStart(2, '0')}</b><span>{filtered ? 'MATCHES' : 'TITLES'}</span>
	</div>
</header>
{#if data.saved}<p role="status" class="lib-message">Changes saved to your library.</p>{/if}
<form class="lib-filter" method="GET">
	<TextField
		id="q"
		name="q"
		label="Search your library"
		placeholder="Title, genre, tag or credit"
		type="search"
		value={f.q}
		maxlength={100}
	/>
	<SelectField id="type" name="type" label="Media type" value={f.type}>
		<option value="">All media</option>
		{#each types as type}<option value={type}>{labels[type]}</option>{/each}
	</SelectField>
	<SelectField id="group" name="group" label="Category or collection" value={f.group}>
		<option value="">All groups</option>
		{#each data.groups as group}<option value={group.id}>
				{group.kind === 'collection' ? 'Collection · ' : ''}{group.name}
			</option>{/each}
	</SelectField>
	<SelectField id="order" name="order" label="Sort by" value={f.order}>
		<option value="recent">Newest first</option><option value="updated">Last edited</option><option
			value="title"
		>
			Title A–Z
		</option><option value="rating">Highest rated</option>
	</SelectField>
	<input type="hidden" name="view" value={f.view} />
	{#if f.archived}<input type="hidden" name="archived" value="1" />{/if}
	<Button type="submit">Search →</Button>
</form>
<div class="lib-tools">
	<a href={f.archived ? '/library?archived=1' : '/library'}>Clear filters</a>
	<div class="lib-switch">
		<a aria-current={f.view === 'list' ? 'page' : undefined} href={link({ view: 'list' })}>
			List
		</a><a aria-current={f.view === 'grid' ? 'page' : undefined} href={link({ view: 'grid' })}>
			Grid
		</a>
	</div>
</div>
{#if data.results.length}
	<ul class="lib-results" class:tiles={f.view === 'grid'}>
		{#each data.results as row (row.id)}
			<li class="lib-row">
				<div class={'lib-cover c-' + row.type} aria-hidden="true">
					<span>{['01', '02', '03', '04', '05'][types.indexOf(row.type)]}</span><b>
						{row.title.charAt(0).toUpperCase()}
					</b>
				</div>
				<div class="lib-summary">
					<small>{labels[row.type]} / {row.release || 'Release unknown'} · Manual</small>
					<h2><a href={'/library/' + row.id}>{row.title}</a></h2>
					{#if row.edition || row.platform}<p>
							{[row.edition, row.platform].filter(Boolean).join(' · ')}
						</p>{/if}
					<div class="lib-chips">
						{#each data.groups.filter((g) => row.selected.split(',').includes(g.id)) as group}
							<a href={link({ group: group.id, page: '1' })}>
								<CategoryChip
									label={group.name}
									palette={group.color}
									icon={group.icon || (group.kind === 'collection' ? '▤' : '◆')}
								/>
							</a>
						{/each}
					</div>
				</div>
				<div class="lib-progress">
					{#if row.completed}<strong>✓ Completed</strong>{/if}
					{#if row.season !== null}<small>Season {row.season}</small>{/if}
					{#if row.total !== null && row.progress !== null}<ProgressMeter
							label="Progress"
							value={row.progress}
							max={row.total}
							unit={units[row.type]}
						/>
					{:else if row.progress !== null}<span>{row.progress} {units[row.type]}</span>
					{:else if !row.completed}<span>No progress yet</span>{/if}
					{#if row.ownership}<small>{row.ownership}</small>{/if}
				</div>
				<div class="lib-rating">
					{row.rating === null ? 'Unrated' : '★ ' + row.rating + ' / 10'}
				</div>
			</li>
		{/each}
	</ul>
	<nav class="lib-tools" aria-label="Result pages">
		{#if f.page > 1}<a href={link({ page: String(f.page - 1) })}>← Previous</a>{/if}
		<span>Page {f.page} of {Math.ceil(data.count / data.pageSize)}</span>
		{#if f.page * data.pageSize < data.count}<a href={link({ page: String(f.page + 1) })}>
				Next →
			</a>{/if}
	</nav>
{:else}
	<StatusPanel
		kind="empty"
		title={filtered
			? 'No matching titles'
			: f.archived
				? 'Your archive is empty'
				: 'Start with one title'}
		description={filtered
			? 'Change your search or clear the filters.'
			: f.archived
				? 'Archive a title from its edit page to move it here.'
				: 'Pick a media type and give it a title. You can fill in the rest later.'}
	>
		{#snippet actions()}
			{#if filtered}<ActionLink href={f.archived ? '/library?archived=1' : '/library'}>
					Clear filters
				</ActionLink>
			{:else if f.archived}<ActionLink href="/library">Back to library</ActionLink>
			{:else}<ActionLink href="/library/new">+ Add your first title</ActionLink>{/if}
		{/snippet}
	</StatusPanel>
{/if}

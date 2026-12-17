<script lang="ts">
	import { tick } from 'svelte';
	import ActionLink from '#lib/components/ui/ActionLink.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import SelectField from '#lib/components/ui/SelectField.svelte';
	import CheckboxField from '#lib/components/ui/CheckboxField.svelte';
	import CategoryChip from '#lib/components/ui/CategoryChip.svelte';
	import StatusPanel from '#lib/components/ui/StatusPanel.svelte';
	import ProgressMeter from '#lib/components/ui/ProgressMeter.svelte';
	import MediaCard from '#lib/components/ui/MediaCard.svelte';

	let exampleTitle = $state('A very good next adventure');
	let mediaType = $state('Video game');
	let categoryEnabled = $state(true);
	let checked = $state(false);
	const titleError = $derived(
		checked && !exampleTitle.trim() ? 'Enter a title to preview the example.' : undefined
	);
	const exampleValid = $derived(checked && !titleError);
	async function checkExample(event: SubmitEvent) {
		event.preventDefault();
		checked = true;
		await tick();
		if (!exampleTitle.trim()) document.getElementById('example-title')?.focus();
	}
	function resetExample() {
		exampleTitle = 'A very good next adventure';
		mediaType = 'Video game';
		categoryEnabled = true;
		checked = false;
	}
</script>

<svelte:head>
	<title>Interface review — Media Library</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="wrap review-page">
	<header class="review-intro">
		<p class="eyebrow">DEVELOPMENT ONLY / VOL. 02</p>
		<h1>THE INTERFACE<br /><span>WORKSHOP.</span></h1>
		<p class="intro">
			Reusable pieces for the next chapter. Try the controls, resize the page, and follow the focus.
		</p>
		<p class="review-note">
			Fictional examples only. Nothing here is saved or sent to a provider. This route returns 404
			in production.
		</p>
		<nav class="review-index" aria-label="Interface examples">
			<a href="#controls">01 / Controls</a><a href="#cards">02 / Media cards</a><a href="#states">
				03 / States
			</a>
		</nav>
	</header>

	<section class="review-section" id="controls" aria-labelledby="controls-title">
		<div class="section-heading">
			<p class="eyebrow">01 / THE BASICS</p>
			<h2 id="controls-title">MADE TO BE USED.</h2>
		</div>
		<div class="review-columns">
			<form class="review-form" onsubmit={checkExample} novalidate>
				<TextField
					id="example-title"
					label="Example title"
					hint="Try a long title, or clear this field to inspect its error state."
					error={titleError}
					bind:value={exampleTitle}
					maxlength={240}
					autocomplete="off"
					required
				/>
				<SelectField id="example-type" label="Media type" bind:value={mediaType}>
					<option>Video game</option><option>Movie</option><option>Anime</option><option>
						Animated series
					</option><option>Television</option>
				</SelectField>
				<CheckboxField
					id="example-category"
					label="Show the example category"
					hint="Categories always have a text label, alongside their color."
					bind:checked={categoryEnabled}
				/>
				<div class="button-row">
					<Button type="submit">Check example</Button><Button
						variant="secondary"
						onclick={resetExample}
					>
						Reset example
					</Button>
				</div>
				<p class="review-feedback" role="status">
					{exampleValid ? 'Example checked. No data was saved.' : ''}
				</p>
			</form>
			<div class="review-stack">
				<div class="review-callout">
					<h3>ONE PALETTE. CLEAR SIGNALS.</h3>
					<p>
						Blue for identity. Lime and pink for highlights. Graphite for words that need to be
						read.
					</p>
					<div class="button-row">
						<CategoryChip label="Backlog" icon="+" palette="lime" /><CategoryChip
							label="Favorites"
							icon="★"
							palette="pink"
						/><CategoryChip label="Weekend watch" palette="blue" />
					</div>
				</div>
				<TextField
					id="example-disabled"
					label="Unavailable control"
					value="Read-only example"
					hint="Disabled while the related action is unavailable."
					disabled
				/>
				<div class="button-row">
					<Button disabled>Unavailable</Button><Button busy>Checking example…</Button><ActionLink
						href="#states"
						variant="secondary"
					>
						View states ↓
					</ActionLink>
				</div>
			</div>
		</div>
	</section>

	<section class="review-section" id="cards" aria-labelledby="cards-title">
		<div class="section-heading">
			<p class="eyebrow">02 / YOUR NEXT DISCOVERY</p>
			<h2 id="cards-title">ROOM FOR EVERY TITLE.</h2>
			<p>Presentation examples, with missing artwork and unknown release dates left explicit.</p>
		</div>
		<div class="media-grid">
			<MediaCard
				title={exampleTitle.trim() || 'Untitled example'}
				{mediaType}
				releaseLabel="Release date unknown"
				category={categoryEnabled ? { label: 'Backlog', icon: '+', palette: 'lime' } : undefined}
			/>
			<MediaCard
				title="The Extraordinary Adventures of a Very Long Film Title: The Complete Extended Edition"
				mediaType="Movie"
				releaseLabel="Year only · 2004 (example)"
				category={{ label: 'A category with a longer name', palette: 'pink' }}
			/>
			<MediaCard
				title="Summer Signals"
				mediaType="Anime"
				releaseLabel="Date to be announced (example)"
			/>
			<MediaCard
				title="Midnight Broadcast"
				mediaType="Animated series"
				releaseLabel="Release date unknown"
				category={{ label: 'Watch later', palette: 'blue' }}
			/>
		</div>
	</section>

	<section class="review-section" id="states" aria-labelledby="states-title">
		<div class="section-heading">
			<p class="eyebrow">03 / EVERY STATE COUNTS</p>
			<h2 id="states-title">NO DEAD ENDS.</h2>
			<p>
				Static examples of future content states. No search, import or background job is running.
			</p>
		</div>
		<div class="review-stack">
			<StatusPanel
				kind="empty"
				heading="h3"
				title="Nothing in this collection yet."
				description="When collections are available, this space will explain how to add the first title."
			/>
			<StatusPanel
				kind="loading"
				heading="h3"
				title="Checking for matches…"
				description="A calm loading state. Your query stays available while a request is in progress."
			/>
			<StatusPanel
				kind="error"
				heading="h3"
				title="The search could not finish."
				description="Keep the current query and offer a retry when a real search service is connected."
			/>
			<div class="review-progress">
				<ProgressMeter label="Example progress" value={3} max={8} unit="items" /><ProgressMeter
					label="Unknown-length example"
					indeterminate
				/>
			</div>
		</div>
	</section>
</div>

<style>
	.review-page {
		padding-block: var(--space-12);
	}
	.review-intro h1 {
		font-size: clamp(44px, 7vw, 88px);
	}
	.review-intro h1 span {
		color: var(--blue);
	}
	.review-note {
		max-width: 680px;
		padding-left: var(--space-4);
		border-left: 4px solid var(--link);
		font-size: var(--text-small);
	}
	.review-index {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4) var(--space-8);
		margin-top: var(--space-8);
	}
	.review-index a {
		display: inline-flex;
		align-items: center;
		min-height: var(--control-height);
		color: var(--link);
		font: 700 var(--text-small)/1.5 var(--font-label);
	}
	.review-section {
		border-top: 2px solid var(--ink);
		margin-top: var(--space-12);
		padding-top: var(--space-8);
	}
	.section-heading {
		margin-bottom: var(--space-8);
	}
	.section-heading h2 {
		font-size: clamp(30px, 4vw, 48px);
		margin-bottom: var(--space-4);
	}
	.review-columns {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-12);
	}
	.review-form,
	.review-stack,
	.review-progress {
		display: grid;
		gap: var(--space-6);
		align-content: start;
		min-width: 0;
	}
	.review-callout {
		padding: var(--space-6);
		border: 2px solid var(--ink);
		background: var(--lime);
	}
	.review-callout h3 {
		font: 900 1.5rem/1.1 var(--font-display);
		margin-top: 0;
	}
	.review-feedback {
		min-height: 1.6em;
		margin: 0;
		font-size: var(--text-small);
	}
	.review-progress {
		padding-block: var(--space-4);
	}
	@media (max-width: 800px) {
		.review-columns {
			grid-template-columns: 1fr;
			gap: var(--space-8);
		}
	}
</style>

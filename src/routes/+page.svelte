<script lang="ts">
	import ActionLink from '#lib/components/ui/ActionLink.svelte';
	const types = [
		[
			'Video games',
			'Separate the games you own from the ones you want. Keep track of editions, platforms and time played.'
		],
		['Movies', 'Save films for a movie night and keep your own ratings and notes.'],
		['Anime', 'Track a season at a time and remember the next episode.'],
		['Animated series', 'Give animated shows their own shelf, separate from anime.'],
		['Television', 'Follow the series you’re watching and see when new seasons arrive.']
	];
	const features = [
		[
			'Find the right edition',
			'Search once for artwork, release dates and credits. Review the match or add a title by hand. Your notes stay yours when details change.'
		],
		[
			'Bring your lists',
			'Start with a spreadsheet or an export from Notion, Obsidian or Playnite. Check the matches and fix mistakes before importing.'
		],
		[
			'Connect your games',
			'Optional Steam linking will help you choose which visible games to bring over. A wishlist entry stays separate from a game you own.'
		],
		[
			'Make your own shelves',
			'Try “Rainy Sundays” or “Play with friends”. Set a rule to move upcoming releases when they arrive, without losing the categories you chose.'
		],
		[
			'Share a shortlist',
			'Keep your library private by default. Share a collection with friends and let them copy titles without copying your notes or progress.'
		]
	];
</script>

<svelte:head>
	<title>Media Library — All your worlds. One place.</title>
	<meta
		name="description"
		content="A free, independent home for your games, movies, anime and series. Media Library is currently in development."
	/>
</svelte:head>

<section class="hero wrap" aria-labelledby="hero-title">
	<div class="hero-copy">
		<p class="eyebrow">
			<span class="square" aria-hidden="true"></span> LESS SPREADSHEET. MORE GOOD STUFF.
		</p>
		<h1 id="hero-title">ALL YOUR<br />WORLDS.<br /><span>ONE PLACE.</span></h1>
		<p class="intro">
			The games you’ll play. The films you’ll love. The series you’ll stay up for. A home for
			everything on your list.
		</p>
		<div class="button-row">
			<ActionLink href="/library">Open my library <span aria-hidden="true">→</span></ActionLink>
			<a href="#the-idea">Take the tour ↓</a>
		</div>
	</div>
	<aside class="index-panel" aria-labelledby="index-title">
		<div class="panel-label">THE ENTERTAINMENT INDEX <span aria-hidden="true">[ 05 ]</span></div>
		<h2 id="index-title">PICK YOUR<br />OBSESSION.</h2>
		<ol class="media-index">
			{#each types as [title, description], i (title)}
				<li>
					<details>
						<summary><span>0{i + 1}</span> {title} <b aria-hidden="true">+</b></summary>
						<p>{description}</p>
					</details>
				</li>
			{/each}
		</ol>
		<p class="panel-footer">OPEN A SECTION TO EXPLORE THE PLAN.</p>
	</aside>
</section>
<div class="promise-bar">
	<div class="wrap">
		<strong>FREE FOR EVERYONE.</strong><span>
			No subscriptions. No premium tiers. Just your entertainment.
		</span>
	</div>
</div>
<section class="idea wrap" id="the-idea" aria-labelledby="idea-title">
	<div>
		<p class="eyebrow">A LITTLE LESS ADMIN</p>
		<h2 id="idea-title">YOUR BACKLOG.<br />YOUR RULES.</h2>
	</div>
	<div>
		<p>
			Media Library is being built for people whose next great discovery gets lost in a spreadsheet,
			a note, or a very long list.
		</p>
		<p>
			The plan: bring your entertainment together, keep your own categories, and let reliable
			metadata handle the busywork. Your personal library will be private by default.
		</p>
	</div>
</section>
<section class="development wrap" id="in-the-works" aria-labelledby="development-title">
	<p class="eyebrow">IN THE WORKS / FEATURE PREVIEW</p>
	<h2 id="development-title">FROM WISHLIST TO WEEKEND.</h2>
	<div class="tour">
		{#each features as [title, description], i (title)}
			<article>
				<p class="eyebrow">0{i + 1} / 05</p>
				<h3>{title}</h3>
				<p>{description}</p>
			</article>
		{/each}
		<article class="creator">
			<p class="eyebrow">BEHIND THE SCENES</p>
			<h3>Built independently</h3>
			<p>A community project for people with too many lists. Every feature will be free.</p>
			<a href="/about">Meet the project creator →</a>
		</article>
	</div>
</section>
<section class="invite wrap" aria-labelledby="join">
	<div>
		<h2 id="join">GET IN EARLY.</h2>
		<p>
			Create a private library, organize your titles and pick up where you left off. Imports,
			automatic updates and sharing are still in development.
		</p>
	</div>
	<ActionLink href="/library">Open my library →</ActionLink>
</section>

<style>
	.hero-copy .button-row {
		margin-top: 1.75rem;
		gap: 1.5rem;
		font-weight: bold;
		font-size: 0.95rem;
	}
	.media-index li {
		padding: 0;
	}
	.media-index details {
		flex: 1;
	}
	.media-index summary {
		display: flex;
		align-items: center;
		gap: 1rem;
		cursor: pointer;
		min-height: 48px;
		list-style: none;
	}
	.media-index summary::-webkit-details-marker {
		display: none;
	}
	.media-index summary b {
		margin-left: auto;
		font-size: 1.2rem;
	}
	.media-index details[open] b {
		transform: rotate(45deg);
	}
	.media-index li p {
		font-size: 0.92rem;
		font-weight: 400;
		margin: 0 0 1rem;
	}
	.development h2,
	.invite h2 {
		font-size: clamp(2rem, 4vw, 3.8rem);
		margin-bottom: 1.5rem;
	}
	.tour {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		border-top: 2px solid;
		border-left: 2px solid;
	}
	article {
		padding: clamp(1rem, 2.1vw, 2rem);
		border-bottom: 2px solid;
		border-right: 2px solid;
	}
	article .eyebrow {
		color: var(--link);
	}
	article h3 {
		margin: 0 0 0.75rem;
		font-size: 1.35rem;
		line-height: 1.25;
	}
	article p:last-child,
	.invite p {
		margin: 0;
	}
	.creator {
		background: var(--lime);
	}
	.creator .eyebrow {
		color: var(--ink);
	}
	.creator a {
		font-weight: bold;
	}
	.invite {
		display: flex;
		gap: 2rem;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		padding: clamp(1.25rem, 3vw, 2.5rem);
		background: var(--surface);
		border: 2px solid;
		margin-bottom: 3rem;
		box-shadow: 6px 6px var(--blue);
	}
	.invite p {
		max-width: 36rem;
	}
	@media (max-width: 900px) {
		.tour {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 600px) {
		.tour {
			grid-template-columns: 1fr;
		}
	}
</style>

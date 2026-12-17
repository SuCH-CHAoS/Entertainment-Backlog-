<script lang="ts">
	import '#lib/styles/library.css';
	import type { LayoutProps } from './$types';
	let { children }: LayoutProps = $props();
</script>

<div class="shelf wrap">
	<nav aria-label="Library" class="lib-nav">
		<a href="/library">My library</a>
		<a href="/library/organize">Categories</a>
		<a href="/library/organize?kind=collection">Collections</a>
		<a href="/library?archived=1">Archive</a>
		<a href="/library/new">+ Add title</a>
	</nav>
	{@render children()}
</div>

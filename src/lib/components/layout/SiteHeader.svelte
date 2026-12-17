<script lang="ts">
	import { page } from '$app/state';
	const links = $derived([
		{ href: '/#the-idea', label: 'The idea' },
		{ href: '/library', label: 'My library' },
		{ href: '/about', label: 'About' },
		{ href: '/profile', label: 'My profile' },
		...(page.url.pathname.startsWith('/library') || page.url.pathname === '/profile'
			? []
			: [{ href: '/login', label: 'Log in' }])
	]);
</script>

<a class="skip-link" href="#main">Skip to content</a>
<div class="edition-strip">
	<span>YOUR ENTERTAINMENT, ON YOUR TERMS.</span><span>VOL. 01 / IN DEVELOPMENT</span>
</div>
<header class="masthead wrap">
	<a class="wordmark" href="/" aria-label="Media Library home">
		<span class="mark" aria-hidden="true">M/L</span>MEDIA LIBRARY
		<span class="working-title">WORKING TITLE</span>
	</a>
	<nav class="site-nav desktop-nav" aria-label="Main navigation">
		{#each links as link (link.href)}
			<a href={link.href}>{link.label}</a>
		{/each}
	</nav>
	<details class="mobile-menu">
		<summary><span>Menu</span><span class="menu-indicator" aria-hidden="true">+</span></summary>
		<nav class="site-nav" aria-label="Main navigation">
			{#each links as link (link.href)}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>
	</details>
</header>

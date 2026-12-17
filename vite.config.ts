import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	// Kit's renderer and server actions must share the same Redirect/ActionFailure classes.
	ssr: {
		optimizeDeps: {
			exclude: ['@sveltejs/kit'],
			include: [
				'better-auth/minimal',
				'better-auth/api',
				'better-auth/svelte-kit',
				'better-auth/crypto',
				'better-auth/plugins/username',
				'better-auth/plugins/email-otp',
				'@better-auth/drizzle-adapter',
				'drizzle-orm',
				'drizzle-orm/d1',
				'drizzle-orm/sqlite-core'
			]
		}
	},
	server: {
		fs: {
			deny: [
				'.env',
				'.env.*',
				'*.{crt,pem}',
				'**/.git/**',
				'**/.dev.vars*',
				'**/.wrangler/**',
				'**/.cloudflare/**',
				'**/*.sqlite*'
			]
		}
	},
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			adapter: adapter(),
			inlineStyleThreshold: 0
		})
	]
});

import { env } from 'cloudflare:workers';

function httpsLink(value?: string) {
	if (!value) return null;
	try {
		const url = new URL(value);
		return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
	} catch {
		return null;
	}
}

export function load() {
	const config: Env &
		Partial<
			Record<
				| 'PUBLIC_CREATOR_NAME'
				| 'PUBLIC_CREATOR_BIO'
				| 'PUBLIC_CREATOR_WEBSITE_URL'
				| 'PUBLIC_BUY_ME_A_COFFEE_URL'
				| 'PUBLIC_CREATOR_IMAGE',
				string
			>
		> = env;
	const image = config.PUBLIC_CREATOR_IMAGE;
	return {
		name: config.PUBLIC_CREATOR_NAME?.trim(),
		bio: config.PUBLIC_CREATOR_BIO?.trim(),
		website: httpsLink(config.PUBLIC_CREATOR_WEBSITE_URL),
		support: httpsLink(config.PUBLIC_BUY_ME_A_COFFEE_URL),
		image: image && /^\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)$/.test(image) ? image : null
	};
}

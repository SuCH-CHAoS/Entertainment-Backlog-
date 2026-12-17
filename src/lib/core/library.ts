export const types = ['game', 'movie', 'anime', 'animation', 'tv'] as const;
export type MediaType = (typeof types)[number];
export const labels: Record<MediaType, string> = {
	game: 'Video games',
	movie: 'Movies',
	anime: 'Anime',
	animation: 'Animated series',
	tv: 'TV series'
};
export const colors = ['blue', 'lime', 'pink', 'graphite', 'paper'] as const;
export const kinds = ['category', 'collection'] as const;
export const ownerships = ['', 'Owned', 'Subscription', 'Borrowed', 'Wishlist'] as const;
export const units: Record<MediaType, string> = {
	game: 'hours',
	movie: 'minutes',
	anime: 'episodes',
	animation: 'episodes',
	tv: 'episodes'
};
export const isType = (value: string): value is MediaType => types.some((t) => t === value);
export const fold = (v: string) => v.normalize('NFKC').trim().toLowerCase();
export const validId = (v: string) => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v);
export class LibraryError extends Error {}

export function requiredId(value: string) {
	if (!validId(value)) throw new LibraryError('Invalid selection. Reload the page and try again.');
	return value;
}
function choice<T extends string>(value: string, options: readonly T[]): T {
	const selected = options.find((v) => v === value);
	if (selected === undefined) throw new LibraryError('Choose a valid option.');
	return selected;
}
function field(fields: URLSearchParams, key: string, limit = 240, required = false) {
	const value = fields.get(key)?.trim() ?? '';
	if (required && !value) throw new LibraryError('Enter a ' + key + '.');
	if (value.length > limit || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value))
		throw new LibraryError('Check ' + key + ' and use at most ' + limit + ' characters.');
	return value;
}
function number(fields: URLSearchParams, key: string, max: number, decimal = false) {
	const v = field(fields, key, 16);
	if (!v) return null;
	if (!(decimal ? /^\d+(?:\.\d)?$/ : /^\d+$/).test(v) || Number(v) > max)
		throw new LibraryError(
			'Check ' +
				key +
				'. Use ' +
				(decimal ? 'a number' : 'a whole number') +
				' between 0 and ' +
				max +
				'.'
		);
	return Number(v);
}
function link(fields: URLSearchParams, key: string) {
	const v = field(fields, key, 1024);
	if (!v) return '';
	try {
		const url = new URL(v);
		if (url.protocol === 'https:' && !url.username && !url.password && url.href.length <= 1024)
			return url.href;
	} catch {
		/* Return a field-specific message below. */
	}
	throw new LibraryError('Use an HTTPS address without credentials for ' + key + '.');
}
export function readEntry(fields: URLSearchParams) {
	const type = choice(field(fields, 'type'), types);
	const title = field(fields, 'title', 180, true);
	const release = field(fields, 'release', 10);
	if (release) {
		const date =
			release.length === 4 ? release + '-01-01' : release.length === 7 ? release + '-01' : release;
		if (
			!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
			date.startsWith('0000') ||
			!Number.isFinite(Date.parse(date)) ||
			new Date(date).toISOString().slice(0, 10) !== date
		)
			throw new LibraryError('Use a valid release year, year-month or full date.');
	}
	const episodic = units[type] === 'episodes';
	const progress = number(fields, 'progress', 999999, type === 'game');
	const total = number(fields, 'total', 999999, type === 'game');
	if (total === 0 || (progress !== null && total !== null && progress > total))
		throw new LibraryError('Use a positive total at least as large as your current progress.');
	const media = {
		type,
		title,
		release,
		description: field(fields, 'description', 3000),
		genre: field(fields, 'genre'),
		edition: field(fields, 'edition'),
		region: field(fields, 'region', 80),
		link: link(fields, 'link'),
		artwork: link(fields, 'artwork'),
		developer: field(fields, 'developer'),
		publisher: field(fields, 'publisher'),
		platform: field(fields, 'platform'),
		director: field(fields, 'director'),
		cast: field(fields, 'cast', 800),
		studio: field(fields, 'studio'),
		airing: episodic ? field(fields, 'airing') : ''
	};
	const tags = field(fields, 'tags', 500);
	const personal = {
		rating: number(fields, 'rating', 10, true),
		notes: field(fields, 'notes', 5000),
		tags,
		progress,
		total,
		season: episodic ? number(fields, 'season', 9999) : null,
		completed: fields.get('completed') === 'on',
		ownership: choice(field(fields, 'ownership'), ownerships),
		store: field(fields, 'store', 120)
	};
	const groups = [...new Set(fields.getAll('group').map(requiredId))];
	if (groups.length > 128) throw new LibraryError('Choose up to 128 groups per title.');
	const search = fold(
		[
			title,
			media.genre,
			media.edition,
			media.platform,
			media.studio,
			media.developer,
			media.director,
			media.cast,
			media.publisher,
			tags
		].join(' ')
	);
	return { media, personal, search, groups };
}
export function readGroup(fields: URLSearchParams) {
	const kind = choice(field(fields, 'kind'), kinds);
	const name = field(fields, 'name', 60, true);
	const scope =
		kind === 'collection'
			? [...types]
			: [...new Set(fields.getAll('scope').map((v) => choice(v, types)))];
	if (!scope.length) throw new LibraryError('Choose at least one media type.');
	return {
		scope,
		values: {
			name,
			kind,
			nameKey: fold(name),
			icon: field(fields, 'icon', 8),
			color: choice(field(fields, 'color'), colors),
			description: field(fields, 'description', 400)
		}
	};
}
export function filters(p: URLSearchParams) {
	const type = p.get('type') ?? '';
	const group = p.get('group') ?? '';
	const page = Number(p.get('page'));
	return {
		q: p.get('q')?.trim().slice(0, 100) ?? '',
		type: isType(type) ? type : '',
		group: validId(group) ? group : '',
		order: ['title', 'rating', 'updated'].find((o) => o === p.get('order')) ?? 'recent',
		page: Number.isSafeInteger(page) && page >= 1 && page <= 100000 ? page : 1,
		view: p.get('view') === 'grid' ? 'grid' : 'list',
		archived: p.get('archived') === '1'
	};
}

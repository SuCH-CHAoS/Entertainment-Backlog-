import { error } from '@sveltejs/kit';
import { library, change } from '#lib/server/library.ts';
import { readEntry, requiredId, validId, isType, LibraryError } from '#lib/core/library.ts';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = async (event) => {
	const store = await library(event);
	const { id } = event.params;
	const type = event.url.searchParams.get('type') ?? 'game';
	if (id !== 'new' && !validId(id)) error(404, 'Title unavailable');
	const [entry, groups] = await Promise.all([id === 'new' ? null : store.find(id), store.groups()]);
	if (id !== 'new' && !entry) error(404, 'Title unavailable');
	return { entry, groups, type: entry?.type ?? (isType(type) ? type : 'game') };
};
export const actions = {
	save: change(async (store, fields, event) => {
		const id = event.params.id!;
		const input = readEntry(fields);
		const groups = await store.groups();
		if (
			input.groups.some(
				(value) =>
					!groups.some((group) => group.id === value && group.scope.includes(input.media.type))
			)
		)
			throw new LibraryError(
				'One of these groups is unavailable for this media type. Check your selections.'
			);
		await store.save(
			input,
			id === 'new'
				? undefined
				: { id: requiredId(id), revision: requiredId(fields.get('revision') ?? '') }
		);
		return (
			'/library?saved=1' +
			(id !== 'new' && event.url.searchParams.get('archived') === '1' ? '&archived=1' : '')
		);
	}),
	archive: change(async (store, fields, event) => {
		const archive = fields.get('archive');
		if (!['yes', 'no'].includes(archive ?? '')) throw new LibraryError('Select an archive action.');
		await store.archive(
			requiredId(event.params.id!),
			requiredId(fields.get('revision') ?? ''),
			archive === 'yes'
		);
		return '/library?archived=' + (archive === 'yes' ? '1' : '0');
	})
};

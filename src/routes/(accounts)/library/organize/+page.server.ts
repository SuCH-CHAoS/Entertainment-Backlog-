import { error } from '@sveltejs/kit';
import { library, change } from '#lib/server/library.ts';
import { readGroup, requiredId, LibraryError } from '#lib/core/library.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const store = await library(event);
	const groups = await store.groups();
	const id = event.url.searchParams.get('edit');
	const selected = groups.find((group) => group.id === id);
	if (id && !selected) error(404, 'Group unavailable');
	const kind =
		selected?.kind ??
		(event.url.searchParams.get('kind') === 'collection' ? 'collection' : 'category');
	return { selected, kind, groups: groups.filter((g) => g.kind === kind) };
};
export const actions = {
	save: change(async (store, fields) => {
		const input = readGroup(fields),
			id = fields.get('id');
		if (id) {
			const group = (await store.groups()).find((g) => g.id === id);
			if (!group) throw new LibraryError('Group unavailable.');
			if (group.count && group.scope.some((type) => !input.scope.includes(type))) {
				// Check used types before narrowing. A foreign key also protects concurrent edits.
				if (!(await store.canRestrict(id, input.scope)))
					throw new LibraryError(
						'Remove titles of excluded types from this category first. Check archived titles too.'
					);
			}
		}
		await store.saveGroup(
			input,
			id ? { id: requiredId(id), revision: requiredId(fields.get('revision') ?? '') } : undefined
		);
		return '/library/organize?kind=' + input.values.kind;
	}),
	manage: change(async (store, fields) => {
		await store.organize(fields);
		return (
			'/library/organize?kind=' + (fields.get('kind') === 'collection' ? 'collection' : 'category')
		);
	})
};

import { library } from '#lib/server/library.ts';
import { filters } from '#lib/core/library.ts';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = async (event) => {
	const store = await library(event);
	const filter = filters(event.url.searchParams);
	const [page, groups] = await Promise.all([store.list(filter), store.groups()]);
	return { ...page, groups, filter, saved: event.url.searchParams.has('saved') };
};

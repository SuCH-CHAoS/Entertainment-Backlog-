import { and, asc, desc, eq, exists, notInArray, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import {
	entries as e,
	media as m,
	groups as g,
	groupTypes as t,
	memberships as a
} from './library-schema';
import {
	LibraryError,
	fold,
	requiredId,
	type MediaType,
	type filters,
	type readEntry,
	type readGroup
} from '../../../core/library';

export const pageSize = 18;
const conflict = () =>
	new LibraryError('This record changed or is no longer available. Reload before editing again.');
const uuid = () => crypto.randomUUID();

export function libraryStore(binding: D1Database, owner: string) {
	const db = drizzle(binding);
	const mine = eq(e.owner, owner);
	const myGroups = eq(g.owner, owner);
	const join = and(eq(m.owner, e.owner), eq(m.id, e.mediaId));
	const groupCount = sql<number>`(select count(*) from library_memberships a where a.owner_id=library_groups.owner_id and a.group_id=library_groups.id)`;
	const selected = sql<string>`coalesce((select group_concat(group_id) from library_memberships a where a.owner_id=library_entries.owner_id and a.entry_id=library_entries.id and a.source='manual'),'')`;
	const groupQuery = () =>
		db
			.select({
				id: g.id,
				name: g.name,
				kind: g.kind,
				description: g.description,
				color: g.color,
				icon: g.icon,
				revision: g.revision,
				count: groupCount,
				scope: sql<string>`(select group_concat(media_type) from library_group_types t where t.owner_id=library_groups.owner_id and t.group_id=library_groups.id)`
			})
			.from(g)
			.where(myGroups)
			.orderBy(g.kind, g.position, g.id)
			.limit(129);
	async function groups() {
		return (await groupQuery()).map((row) => ({
			...row,
			scope: row.scope.split(',') as MediaType[]
		}));
	}
	async function list(f: ReturnType<typeof filters>) {
		const match = and(
			mine,
			eq(e.archived, f.archived),
			f.type ? eq(m.type, f.type as MediaType) : undefined,
			f.q ? sql`instr(${e.search},${fold(f.q)}) > 0` : undefined,
			f.group
				? exists(
						db
							.select({ one: sql`1` })
							.from(a)
							.where(and(eq(a.owner, owner), eq(a.groupId, f.group), eq(a.entryId, e.id)))
					)
				: undefined
		);
		const sort =
			f.order === 'title'
				? asc(sql`${m.title} collate nocase`)
				: f.order === 'rating'
					? desc(e.rating)
					: f.order === 'updated'
						? desc(e.updated)
						: desc(e.added);
		const [results, totals] = await db.batch([
			db
				.select({
					id: e.id,
					title: m.title,
					type: m.type,
					edition: m.edition,
					platform: m.platform,
					release: m.release,
					rating: e.rating,
					progress: e.progress,
					total: e.total,
					season: e.season,
					completed: e.completed,
					ownership: e.ownership,
					selected
				})
				.from(e)
				.innerJoin(m, join)
				.where(match)
				.orderBy(sort, e.id)
				.limit(pageSize)
				.offset((f.page - 1) * pageSize),
			db
				.select({ count: sql<number>`count(*)` })
				.from(e)
				.innerJoin(m, join)
				.where(match)
		]);
		return { results, count: totals[0].count, pageSize };
	}
	async function find(id: string) {
		const [row] = await db
			.select({ personal: e, media: m, selected })
			.from(e)
			.innerJoin(m, join)
			.where(and(mine, eq(e.id, id)))
			.limit(1);
		if (!row) return null;
		const { owner: _, mediaId: __, search: ___, ...personal } = row.personal;
		const { owner: ____, id: _____, ...details } = row.media;
		return { ...details, ...personal, groups: row.selected.split(',').filter(Boolean) };
	}
	async function save(
		input: ReturnType<typeof readEntry>,
		existing?: { id: string; revision: string }
	) {
		const { media, personal, search, groups: assigned } = input;
		const revision = uuid(),
			id = existing?.id ?? uuid(),
			mediaId = uuid(),
			now = Date.now();
		const values = { ...personal, search, revision, updated: now };
		const touched = and(mine, eq(e.id, id), eq(e.revision, revision));
		// A fresh revision ties every dependent mutation to the successful compare-and-set.
		const replaceGroups = db.insert(a)
			.select(sql`select ${owner}, ${id}, value, ${media.type}, 'manual'
   from json_each(${JSON.stringify(assigned)}) where exists (select 1 from library_entries where owner_id=${owner} and id=${id} and revision=${revision})`);
		if (!existing) {
			await db.batch([
				db.insert(m).values({ ...media, owner, id: mediaId }),
				db.insert(e).values({ ...values, owner, id, mediaId, type: media.type, added: now }),
				replaceGroups
			]);
		} else {
			const [updated] = await db.batch([
				db
					.update(e)
					.set(values)
					.where(and(mine, eq(e.id, id), eq(e.type, media.type), eq(e.revision, existing.revision)))
					.returning({ id: e.id }),
				db
					.update(m)
					.set(media)
					.where(
						and(eq(m.owner, owner), eq(m.id, db.select({ id: e.mediaId }).from(e).where(touched)))
					),
				db.delete(a).where(
					and(
						eq(a.owner, owner),
						eq(a.entryId, id),
						eq(a.source, 'manual'),
						exists(
							db
								.select({ one: sql`1` })
								.from(e)
								.where(touched)
						)
					)
				),
				replaceGroups
			]);
			if (!updated.length) throw conflict();
		}
		return id;
	}
	async function archive(id: string, revision: string, archived: boolean) {
		const rows = await db
			.update(e)
			.set({ archived, revision: uuid(), updated: Date.now() })
			.where(and(mine, eq(e.id, id), eq(e.revision, revision)))
			.returning({ id: e.id });
		if (!rows.length) throw conflict();
	}
	async function saveGroup(
		input: ReturnType<typeof readGroup>,
		existing?: { id: string; revision: string }
	) {
		const { values, scope } = input;
		const id = existing?.id ?? uuid(),
			revision = uuid();
		const current = await groups();
		if (
			current.some(
				(row) => row.kind === values.kind && row.id !== id && fold(row.name) === values.nameKey
			)
		)
			throw new LibraryError('You already use this name. Choose another.');
		if (!existing && current.length >= 128)
			throw new LibraryError('This preview supports up to 128 categories and collections.');
		if (!existing) {
			await db.batch([
				db.insert(g).values({ ...values, id, owner, revision, position: Date.now() }),
				db.insert(t).values(scope.map((type) => ({ type, groupId: id, owner })))
			]);
		} else {
			const [updated] = await db.batch([
				db
					.update(g)
					.set({ ...values, revision })
					.where(
						and(myGroups, eq(g.id, id), eq(g.kind, values.kind), eq(g.revision, existing.revision))
					)
					.returning({ id: g.id }),
				db.delete(t).where(
					and(
						eq(t.owner, owner),
						eq(t.groupId, id),
						notInArray(t.type, scope),
						exists(
							db
								.select({ one: sql`1` })
								.from(g)
								.where(and(myGroups, eq(g.id, id), eq(g.revision, revision)))
						)
					)
				),
				db
					.insert(t)
					.select(
						sql`select ${owner},${id},value from json_each(${JSON.stringify(scope)}) where exists (select 1 from library_groups where owner_id=${owner} and id=${id} and revision=${revision})`
					)
					.onConflictDoNothing()
			]);
			if (!updated.length) throw conflict();
		}
	}
	async function organize(fields: URLSearchParams) {
		const id = requiredId(fields.get('id') ?? ''),
			revision = requiredId(fields.get('revision') ?? '');
		const op = fields.get('op');
		if (op === 'delete') {
			if (fields.get('confirm') !== 'yes') throw new LibraryError('Confirm removal first.');
			const rows = await db
				.delete(g)
				.where(
					and(
						myGroups,
						eq(g.id, id),
						eq(g.revision, revision),
						eq(groupCount, Number(fields.get('count')))
					)
				)
				.returning({ id: g.id });
			if (!rows.length) throw conflict();
			return;
		}
		if (op !== 'up' && op !== 'down') throw new LibraryError('Choose a move direction.');
		const found = await db
			.select({ id: g.id, kind: g.kind, position: g.position, revision: g.revision })
			.from(g)
			.where(myGroups)
			.orderBy(g.position, g.id)
			.limit(129);
		const item = found.find((r) => r.id === id && r.revision === revision);
		if (!item) throw conflict();
		const same = found.filter((r) => r.kind === item.kind);
		const other = same[same.indexOf(item) + (op === 'up' ? -1 : 1)];
		if (!other) throw conflict();
		const rows = await db
			.update(g)
			.set({
				position: sql`case when id=${id} then ${other.position} else ${item.position} end`,
				revision: uuid()
			})
			.where(
				and(
					myGroups,
					sql`id in (${id},${other.id}) and (select count(*) from library_groups where owner_id=${owner} and ((id=${id} and revision=${revision}) or (id=${other.id} and revision=${other.revision})))=2`
				)
			)
			.returning({ id: g.id });
		if (rows.length !== 2) throw conflict();
	}
	async function canRestrict(id: string, scope: MediaType[]) {
		const rows = await db
			.select({ id: a.entryId })
			.from(a)
			.where(and(eq(a.owner, owner), eq(a.groupId, id), notInArray(a.type, scope)))
			.limit(1);
		return !rows.length;
	}
	return { groups, list, find, save, archive, saveGroup, organize, canRestrict };
}

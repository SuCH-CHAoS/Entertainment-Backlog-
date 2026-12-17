import {
	sqliteTable,
	text,
	integer,
	real,
	foreignKey,
	index,
	unique,
	primaryKey,
	check
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { user } from './auth-schema';
import { types, colors, kinds, ownerships } from '../../../core/library';

const owner = () =>
	text('owner_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' });
const mediaType = () => text('media_type', { enum: types }).notNull();
const typeConstraint = sql`media_type in ('game','movie','anime','animation','tv')`;
const detail = (name: string) => text(name).notNull().default('');

export const media = sqliteTable(
	'media_items',
	{
		id: text('id').primaryKey(),
		owner: owner(),
		type: mediaType(),
		source: text('source').notNull().default('manual'),
		title: text('title').notNull(),
		description: detail('description'),
		genre: detail('genre'),
		edition: detail('edition'),
		region: detail('region'),
		release: detail('release_date'),
		link: detail('link'),
		artwork: detail('artwork'),
		developer: detail('developer'),
		publisher: detail('publisher'),
		platform: detail('platform'),
		director: detail('director'),
		cast: detail('cast_names'),
		studio: detail('studio'),
		airing: detail('airing')
	},
	(t) => [
		unique().on(t.owner, t.id, t.type),
		index('media_owner_title').on(t.owner, t.title),
		check('media_kind', typeConstraint),
		check('media_title', sql`length(trim(title)) between 1 and 180`)
	]
);

export const externalIds = sqliteTable(
	'media_external_ids',
	{
		mediaId: text('media_id')
			.notNull()
			.references(() => media.id, { onDelete: 'cascade' }),
		provider: text('provider').notNull(),
		namespace: text('namespace').notNull(),
		externalId: text('external_id').notNull()
	},
	(t) => [
		primaryKey({ columns: [t.mediaId, t.provider, t.namespace, t.externalId] }),
		index('external_lookup').on(t.provider, t.namespace, t.externalId)
	]
);

export const entries = sqliteTable(
	'library_entries',
	{
		id: text('id').primaryKey(),
		owner: owner(),
		mediaId: text('media_id').notNull(),
		type: mediaType(),
		revision: text('revision').notNull(),
		added: integer('added').notNull(),
		updated: integer('updated').notNull(),
		search: text('search_text').notNull(),
		archived: integer('archived', { mode: 'boolean' }).notNull().default(false),
		rating: real('rating'),
		progress: real('progress'),
		total: real('total'),
		season: integer('season'),
		completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
		tags: detail('tags'),
		notes: detail('notes'),
		ownership: text('ownership', { enum: ownerships }).notNull().default(''),
		store: detail('store')
	},
	(t) => [
		unique().on(t.owner, t.id, t.type),
		unique().on(t.owner, t.mediaId),
		foreignKey({
			columns: [t.owner, t.mediaId, t.type],
			foreignColumns: [media.owner, media.id, media.type]
		}).onDelete('cascade'),
		index('library_by_owner').on(t.owner, t.archived, t.added),
		index('library_by_type').on(t.owner, t.type, t.archived, t.added),
		check('rating_range', sql`rating between 0 and 10`),
		check(
			'progress_range',
			sql`(progress is null or progress >= 0) and (total is null or total > 0) and (total is null or progress is null or progress <= total)`
		)
	]
);

export const groups = sqliteTable(
	'library_groups',
	{
		id: text('id').primaryKey(),
		owner: owner(),
		kind: text('kind', { enum: kinds }).notNull(),
		name: text('name').notNull(),
		nameKey: text('name_key').notNull(),
		description: detail('description'),
		color: text('color', { enum: colors }).notNull(),
		icon: detail('icon'),
		position: integer('position').notNull(),
		revision: text('revision').notNull()
	},
	(t) => [
		unique().on(t.owner, t.id),
		unique().on(t.owner, t.kind, t.nameKey),
		index('group_order').on(t.owner, t.kind, t.position),
		check('group_kind', sql`kind in ('category','collection')`)
	]
);

export const groupTypes = sqliteTable(
	'library_group_types',
	{
		owner: text('owner_id').notNull(),
		groupId: text('group_id').notNull(),
		type: mediaType()
	},
	(t) => [
		primaryKey({ columns: [t.owner, t.groupId, t.type] }),
		foreignKey({
			columns: [t.owner, t.groupId],
			foreignColumns: [groups.owner, groups.id]
		}).onDelete('cascade'),
		check('scope_type', typeConstraint)
	]
);

export const memberships = sqliteTable(
	'library_memberships',
	{
		owner: text('owner_id').notNull(),
		entryId: text('entry_id').notNull(),
		groupId: text('group_id').notNull(),
		type: mediaType(),
		source: text('source').notNull().default('manual')
	},
	(t) => [
		primaryKey({ columns: [t.owner, t.entryId, t.groupId, t.source] }),
		foreignKey({
			columns: [t.owner, t.entryId, t.type],
			foreignColumns: [entries.owner, entries.id, entries.type]
		}).onDelete('cascade'),
		foreignKey({
			columns: [t.owner, t.groupId],
			foreignColumns: [groups.owner, groups.id]
		}).onDelete('cascade'),
		foreignKey({
			columns: [t.owner, t.groupId, t.type],
			foreignColumns: [groupTypes.owner, groupTypes.groupId, groupTypes.type]
		}),
		index('members_by_group').on(t.owner, t.groupId, t.type)
	]
);

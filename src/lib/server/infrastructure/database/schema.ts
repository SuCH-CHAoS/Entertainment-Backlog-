import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
export * from './auth-schema';

// Bound the number of sensitive form submissions across Worker instances.
export const authWindow = sqliteTable('auth_window', {
	bucket: text('bucket').primaryKey(),
	startsAt: integer('starts_at').notNull(),
	attempts: integer('attempts').notNull()
});

// Local test mail only. No application route can read the inbox.
export const testMail = sqliteTable(
	'test_mail',
	{
		id: text('id').primaryKey(),
		ciphertext: text('ciphertext').notNull(),
		expiresAt: integer('expires_at').notNull()
	},
	(table) => [index('test_mail_expiry_idx').on(table.expiresAt)]
);

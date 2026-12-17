import { defineConfig } from 'drizzle-kit';

export default defineConfig({
	schema: './src/lib/server/infrastructure/database/schema.ts',
	out: './migrations/sqlite',
	dialect: 'sqlite'
});

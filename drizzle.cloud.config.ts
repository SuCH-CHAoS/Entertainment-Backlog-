import { defineConfig } from 'drizzle-kit';

// The pre-existing account baseline is managed separately. Only catalog and library tables here.
export default defineConfig({
	schema: './src/lib/server/infrastructure/database/library-schema.ts',
	dialect: 'sqlite',
	out: './migrations/cloud',
	migrations: { prefix: 'timestamp' }
});

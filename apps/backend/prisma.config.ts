import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Migrations need a direct (non-pooled) Neon connection; the app itself uses the
// pooled DATABASE_URL through the pg adapter (see src/app/database/prisma.service.ts).
// No env() helper here on purpose: `prisma generate` must work without a database (CI builds).
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
  },
});

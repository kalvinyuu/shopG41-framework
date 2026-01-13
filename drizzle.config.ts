import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

config({ path: '.env.local', debug: true });


export default defineConfig({
  schema: './business-logic/business-logic/db/schema.ts',
  out: './business-logic/business-logic/drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});

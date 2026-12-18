import { defineConfig } from "drizzle-kit";

// Generate-only config. Migrations are applied with Wrangler so D1 keeps a
// single migration history: bunx wrangler d1 migrations apply pesto-and-pine --local
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/server/schema.ts",
  out: "./migrations",
});

import { config as loadEnv } from "dotenv";
import type { Config } from "drizzle-kit";

// Next.js loads .env.local in dev — match that behaviour for drizzle-kit.
loadEnv({ path: ".env.local" });
loadEnv({ path: ".env" });

export default {
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
} satisfies Config;

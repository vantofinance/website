import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DbClient = ReturnType<typeof postgres>;
type Drizzle = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  __vantoSql?: DbClient;
  __vantoDb?: Drizzle;
};

function makeDb(): Drizzle {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local (see .env.example).",
    );
  }
  const client =
    globalForDb.__vantoSql ??
    postgres(connectionString, { max: 1, prepare: false });
  if (process.env.NODE_ENV !== "production") {
    globalForDb.__vantoSql = client;
  }
  const instance = drizzle(client, { schema });
  if (process.env.NODE_ENV !== "production") {
    globalForDb.__vantoDb = instance;
  }
  return instance;
}

export const db: Drizzle = new Proxy({} as Drizzle, {
  get(_target, prop, receiver) {
    const instance = globalForDb.__vantoDb ?? makeDb();
    const value = Reflect.get(instance as object, prop, receiver);
    return typeof value === "function"
      ? (value as (...args: unknown[]) => unknown).bind(instance)
      : value;
  },
});

export { schema };

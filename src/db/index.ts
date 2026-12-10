import { drizzle } from "drizzle-orm/postgres-js";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

const databaseUrl = process.env.DATABASE_URL;

function createDb(): Database {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is required");
  }
  const client = postgres(databaseUrl);
  return drizzle(client, { schema });
}

let _db: Database | null = null;

export function getDb(): Database {
  if (!_db) {
    _db = createDb();
  }
  return _db;
}

// Eager init for convenience (won't throw until first query if DATABASE_URL is missing)
export const db: Database = databaseUrl ? createDb() : (null as unknown as Database);
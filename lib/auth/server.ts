import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { readSession, type SessionPayload } from "./session";

export type CurrentUser = {
  id: string;
  walletAddress: string;
  walletProvider: string;
  username: string | null;
  email: string | null;
  createdAt: Date;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await readSession();
  if (!session) return null;

  try {
    const row = await db.query.users.findFirst({
      where: eq(schema.users.id, session.userId),
    });
    if (!row) return null;
    return {
      id: row.id,
      walletAddress: row.walletAddress,
      walletProvider: row.walletProvider,
      username: row.username,
      email: row.email,
      createdAt: row.createdAt,
    };
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<{
  session: SessionPayload;
  user: CurrentUser;
} | null> {
  const session = await readSession();
  if (!session) return null;
  const user = await getCurrentUser();
  if (!user) return null;
  return { session, user };
}

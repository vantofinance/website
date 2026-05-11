import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { requireUser } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

const RESERVED = new Set([
  "admin",
  "vanto",
  "api",
  "support",
  "help",
  "login",
  "signup",
  "waitlist",
  "profile",
  "settings",
  "team",
  "root",
]);

const BodySchema = z
  .object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3)
      .max(20)
      .regex(USERNAME_RE, "3–20 chars: a–z, 0–9, _")
      .optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email()
      .max(254)
      .optional()
      .or(z.literal("").transform(() => undefined)),
  })
  .refine(
    (v) => v.username !== undefined || v.email !== undefined,
    "Provide a username or email to update.",
  );

export async function PATCH(request: Request) {
  const ctx = await requireUser();
  if (!ctx) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { user } = ctx;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid input",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  const { username, email } = parsed.data;

  if (username !== undefined) {
    if (user.username) {
      return NextResponse.json(
        { error: "Username is already set and can't be changed." },
        { status: 409 },
      );
    }
    if (RESERVED.has(username)) {
      return NextResponse.json(
        { error: "That username is reserved." },
        { status: 409 },
      );
    }
    const clash = await db.query.users.findFirst({
      where: and(
        eq(schema.users.username, username),
        ne(schema.users.id, user.id),
      ),
    });
    if (clash) {
      return NextResponse.json(
        { error: "That username is taken." },
        { status: 409 },
      );
    }
  }

  try {
    const [updated] = await db
      .update(schema.users)
      .set({
        ...(username !== undefined ? { username } : {}),
        ...(email !== undefined ? { email } : {}),
        updatedAt: new Date(),
      })
      .where(eq(schema.users.id, user.id))
      .returning();

    return NextResponse.json({
      ok: true,
      user: {
        id: updated.id,
        walletAddress: updated.walletAddress,
        walletProvider: updated.walletProvider,
        username: updated.username,
        email: updated.email,
      },
    });
  } catch (err) {
    console.error("[profile] update failed", err);
    return NextResponse.json(
      { error: "Could not save your profile. Please try again." },
      { status: 500 },
    );
  }
}

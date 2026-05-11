import { NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { createSession } from "@/lib/auth/session";
import { verifyPrivyAccessToken } from "@/lib/auth/privy";
import { isValidSolanaAddress } from "@/lib/auth/siws";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  accessToken: z.string().min(10).max(4096),
});

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const verified = await verifyPrivyAccessToken(parsed.data.accessToken);
  if (!verified) {
    return NextResponse.json(
      { error: "Privy is not configured or token is invalid." },
      { status: 401 },
    );
  }
  if (!verified.walletAddress || !isValidSolanaAddress(verified.walletAddress)) {
    return NextResponse.json(
      {
        error:
          "No Solana wallet on this Privy account. Connect or create one in Privy first.",
      },
      { status: 400 },
    );
  }

  try {
    const [user] = await db
      .insert(schema.users)
      .values({
        walletAddress: verified.walletAddress,
        walletProvider: "privy",
        privyUserId: verified.privyUserId,
        email: verified.email,
      })
      .onConflictDoUpdate({
        target: schema.users.walletAddress,
        set: {
          walletProvider: "privy",
          privyUserId: verified.privyUserId,
          email: verified.email,
          updatedAt: new Date(),
        },
      })
      .returning();

    await createSession({
      userId: user.id,
      walletAddress: user.walletAddress,
      walletProvider: "privy",
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        walletProvider: user.walletProvider,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("[auth/privy] upsert failed", err);
    return NextResponse.json(
      { error: "Could not sign you in. Please try again." },
      { status: 500 },
    );
  }
}

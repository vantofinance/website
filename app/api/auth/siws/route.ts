import { NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { consumeNonce, createSession } from "@/lib/auth/session";
import { isValidSolanaAddress, verifySiwsSignature } from "@/lib/auth/siws";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  walletAddress: z.string().trim(),
  message: z.string().min(1).max(2048),
  signature: z.string().min(1).max(2048),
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
  const { walletAddress, message, signature } = parsed.data;

  if (!isValidSolanaAddress(walletAddress)) {
    return NextResponse.json(
      { error: "Invalid Solana address" },
      { status: 400 },
    );
  }

  const storedNonce = await consumeNonce(walletAddress);
  if (!storedNonce) {
    return NextResponse.json(
      { error: "Nonce missing or expired. Request a new sign-in challenge." },
      { status: 401 },
    );
  }

  if (!message.includes(`Nonce: ${storedNonce}`)) {
    return NextResponse.json(
      { error: "Signed message does not match issued nonce." },
      { status: 401 },
    );
  }
  if (!message.includes(walletAddress)) {
    return NextResponse.json(
      { error: "Signed message does not match wallet." },
      { status: 401 },
    );
  }

  const valid = verifySiwsSignature({
    walletAddress,
    message,
    signatureBase64: signature,
  });
  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const [user] = await db
      .insert(schema.users)
      .values({
        walletAddress,
        walletProvider: "phantom",
      })
      .onConflictDoUpdate({
        target: schema.users.walletAddress,
        set: { updatedAt: new Date(), walletProvider: "phantom" },
      })
      .returning();

    await createSession({
      userId: user.id,
      walletAddress: user.walletAddress,
      walletProvider: "phantom",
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
    console.error("[auth/siws] upsert failed", err);
    return NextResponse.json(
      { error: "Could not sign you in. Please try again." },
      { status: 500 },
    );
  }
}

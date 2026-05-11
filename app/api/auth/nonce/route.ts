import { NextResponse } from "next/server";
import { z } from "zod";
import { issueNonce } from "@/lib/auth/session";
import { buildSiwsMessage, isValidSolanaAddress } from "@/lib/auth/siws";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  walletAddress: z.string().trim(),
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

  const { walletAddress } = parsed.data;
  if (!isValidSolanaAddress(walletAddress)) {
    return NextResponse.json(
      { error: "Invalid Solana address" },
      { status: 400 },
    );
  }

  const nonce = await issueNonce(walletAddress);
  const host = request.headers.get("host") ?? "vanto.finance";
  const message = buildSiwsMessage({ walletAddress, nonce, domain: host });

  return NextResponse.json({ nonce, message });
}

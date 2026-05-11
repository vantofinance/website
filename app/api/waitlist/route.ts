import { NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { hashIp } from "@/lib/hash";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SOLANA_ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

const BodySchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  walletAddress: z
    .string()
    .trim()
    .regex(SOLANA_ADDRESS_RE, "Invalid Solana address")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  walletProvider: z.enum(["phantom", "privy"]).optional(),
  privyUserId: z.string().trim().max(128).optional(),
  referrer: z.string().trim().max(512).optional(),
});

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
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

  const { email, walletAddress, walletProvider, privyUserId, referrer } =
    parsed.data;

  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ip = forwardedFor?.split(",")[0]?.trim() || realIp;
  const userAgent = request.headers.get("user-agent")?.slice(0, 512);

  try {
    const [row] = await db
      .insert(schema.waitlist)
      .values({
        email,
        walletAddress: walletAddress ?? null,
        walletProvider: walletProvider ?? null,
        privyUserId: privyUserId ?? null,
        referrer: referrer ?? null,
        userAgent: userAgent ?? null,
        ipHash: hashIp(ip),
      })
      .onConflictDoUpdate({
        target: schema.waitlist.email,
        set: {
          walletAddress: walletAddress ?? null,
          walletProvider: walletProvider ?? null,
          privyUserId: privyUserId ?? null,
        },
      })
      .returning({ id: schema.waitlist.id, email: schema.waitlist.email });

    return NextResponse.json({ ok: true, id: row.id, email: row.email });
  } catch (err) {
    console.error("[waitlist] insert failed", err);
    return NextResponse.json(
      { error: "Could not save your spot. Please try again." },
      { status: 500 },
    );
  }
}

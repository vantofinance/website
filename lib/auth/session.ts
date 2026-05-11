import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

const SESSION_COOKIE = "vanto_session";
const NONCE_COOKIE = "vanto_nonce";

function getSecret(): Uint8Array {
  const raw = process.env.SESSION_SECRET;
  if (!raw || raw.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set to a random string of at least 32 chars (see .env.example).",
    );
  }
  return new TextEncoder().encode(raw);
}

export type SessionPayload = {
  userId: string;
  walletAddress: string;
  walletProvider: "phantom" | "privy";
};

const SESSION_TTL = "30d";
const NONCE_TTL = "5m";

export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_TTL)
    .sign(getSecret());

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function readSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.userId === "string" &&
      typeof payload.walletAddress === "string" &&
      (payload.walletProvider === "phantom" ||
        payload.walletProvider === "privy")
    ) {
      return {
        userId: payload.userId,
        walletAddress: payload.walletAddress,
        walletProvider: payload.walletProvider,
      };
    }
  } catch {
    /* invalid token */
  }
  return null;
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function issueNonce(walletAddress: string): Promise<string> {
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const token = await new SignJWT({ nonce, walletAddress })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(NONCE_TTL)
    .sign(getSecret());

  const jar = await cookies();
  jar.set(NONCE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 5,
  });
  return nonce;
}

export async function consumeNonce(
  walletAddress: string,
): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(NONCE_COOKIE)?.value;
  if (!token) return null;
  jar.delete(NONCE_COOKIE);
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.nonce === "string" &&
      payload.walletAddress === walletAddress
    ) {
      return payload.nonce;
    }
  } catch {
    /* invalid */
  }
  return null;
}

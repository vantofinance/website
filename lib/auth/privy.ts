import { PrivyClient } from "@privy-io/server-auth";

let cached: PrivyClient | null = null;

export function getPrivyClient(): PrivyClient | null {
  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;
  const appSecret = process.env.PRIVY_APP_SECRET;
  if (!appId || !appSecret) return null;
  if (!cached) cached = new PrivyClient(appId, appSecret);
  return cached;
}

export type PrivyVerified = {
  privyUserId: string;
  walletAddress: string | null;
  email: string | null;
};

type MaybeWallet = {
  address?: string;
  chainType?: string;
  chain?: string;
  walletClientType?: string;
};

function pickSolanaWallet(account: unknown): string | null {
  if (!account || typeof account !== "object") return null;
  const a = account as MaybeWallet & { type?: string };
  if (a.type && a.type !== "wallet") return null;
  const chain = a.chainType ?? a.chain;
  if (chain !== "solana") return null;
  return typeof a.address === "string" && a.address.length > 0
    ? a.address
    : null;
}

export async function verifyPrivyAccessToken(
  accessToken: string,
): Promise<PrivyVerified | null> {
  const client = getPrivyClient();
  if (!client) return null;

  try {
    const { userId } = await client.verifyAuthToken(accessToken);
    const user = await client.getUserById(userId);

    let walletAddress: string | null = null;
    for (const account of user.linkedAccounts ?? []) {
      const addr = pickSolanaWallet(account);
      if (addr) {
        walletAddress = addr;
        break;
      }
    }
    if (!walletAddress) {
      const primary = (user as { wallet?: unknown }).wallet;
      walletAddress = pickSolanaWallet(primary);
    }

    const email =
      user.email?.address ??
      ((
        user.linkedAccounts?.find((a) => a.type === "email") as
          | { address?: string }
          | undefined
      )?.address ??
        null);

    return {
      privyUserId: user.id,
      walletAddress,
      email,
    };
  } catch {
    return null;
  }
}

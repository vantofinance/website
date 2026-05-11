import { createHash } from "node:crypto";

const SALT =
  process.env.IP_HASH_SALT ?? "vanto-default-salt-change-in-production";

export function hashIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  return createHash("sha256").update(`${SALT}:${ip}`).digest("hex").slice(0, 32);
}

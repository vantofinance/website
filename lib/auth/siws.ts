import nacl from "tweetnacl";
import { PublicKey } from "@solana/web3.js";

export function buildSiwsMessage(opts: {
  walletAddress: string;
  nonce: string;
  domain: string;
}): string {
  const issued = new Date().toISOString();
  return [
    `${opts.domain} wants you to sign in with your Solana account:`,
    opts.walletAddress,
    "",
    "Sign in to Vanto Finance. This will not trigger a blockchain transaction or cost any gas fees.",
    "",
    `Nonce: ${opts.nonce}`,
    `Issued At: ${issued}`,
  ].join("\n");
}

export function verifySiwsSignature(opts: {
  message: string;
  walletAddress: string;
  signatureBase64: string;
}): boolean {
  let pubkeyBytes: Uint8Array;
  try {
    pubkeyBytes = new PublicKey(opts.walletAddress).toBytes();
  } catch {
    return false;
  }

  let signatureBytes: Uint8Array;
  try {
    signatureBytes = Uint8Array.from(
      Buffer.from(opts.signatureBase64, "base64"),
    );
  } catch {
    return false;
  }
  if (signatureBytes.length !== 64) return false;

  const messageBytes = new TextEncoder().encode(opts.message);
  try {
    return nacl.sign.detached.verify(
      messageBytes,
      signatureBytes,
      pubkeyBytes,
    );
  } catch {
    return false;
  }
}

const SOLANA_ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function isValidSolanaAddress(addr: string): boolean {
  if (!SOLANA_ADDRESS_RE.test(addr)) return false;
  try {
    new PublicKey(addr);
    return true;
  } catch {
    return false;
  }
}

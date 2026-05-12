"use client";

import { useLogin, usePrivy } from "@privy-io/react-auth";
import {
  useCreateWallet as useCreateSolanaWallet,
  useWallets as useSolanaWallets,
} from "@privy-io/react-auth/solana";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CloseIcon } from "./icons";
import { connectPhantom, getPhantomProvider } from "@/lib/wallet/phantom";

const PRIVY_ENABLED = Boolean(process.env.NEXT_PUBLIC_PRIVY_APP_ID);

type Props = {
  open: boolean;
  onClose: () => void;
};

export function LoginMenu({ open, onClose }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState<"phantom" | "privy" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const initialFocusRef = useRef<HTMLButtonElement>(null);
  const { authenticated, getAccessToken, ready } = usePrivyOptional();
  const solana = useSolanaWalletsOptional();
  const createSolanaWallet = useCreateSolanaWalletOptional();

  // Stable refs so the Privy onComplete callback (fixed at hook init) can
  // read the latest values without re-binding.
  const getAccessTokenRef = useRef(getAccessToken);
  const createSolanaWalletRef = useRef(createSolanaWallet);
  const solanaWalletsRef = useRef(solana.wallets);
  useEffect(() => {
    getAccessTokenRef.current = getAccessToken;
  }, [getAccessToken]);
  useEffect(() => {
    createSolanaWalletRef.current = createSolanaWallet;
  }, [createSolanaWallet]);
  useEffect(() => {
    solanaWalletsRef.current = solana.wallets;
  }, [solana.wallets]);

  const completePrivySignIn = useCallback(async () => {
    try {
      if (
        solanaWalletsRef.current.length === 0 &&
        createSolanaWalletRef.current
      ) {
        try {
          await createSolanaWalletRef.current();
        } catch (e) {
          if (process.env.NODE_ENV !== "production") {
            console.warn("[vanto] createSolanaWallet:", e);
          }
        }
      }

      const token = await getAccessTokenRef.current();
      if (!token) throw new Error("Could not get Privy access token.");

      const res = await fetch("/api/auth/privy", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ accessToken: token }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Sign-in failed.");

      onClose();
      const target = data.user?.username ? "/" : "/profile";
      router.push(target);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed.");
    } finally {
      setBusy(null);
    }
  }, [onClose, router]);

  const { login: privyLogin } = useLoginOptional({
    onComplete: () => {
      void completePrivySignIn();
    },
    onError: (err: unknown) => {
      setError(
        err instanceof Error
          ? err.message
          : typeof err === "string"
            ? err
            : "Privy sign-in failed.",
      );
      setBusy(null);
    },
  });

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    initialFocusRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function signInWithPhantom() {
    setBusy("phantom");
    setError(null);
    try {
      const { address } = await connectPhantom();

      const nonceRes = await fetch("/api/auth/nonce", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ walletAddress: address }),
      });
      const nonceData = await nonceRes.json();
      if (!nonceRes.ok) {
        throw new Error(nonceData.error ?? "Could not start sign-in.");
      }

      const provider = getPhantomProvider();
      if (!provider?.signMessage) {
        throw new Error("Phantom not detected.");
      }

      const message: string = nonceData.message;
      const encoded = new TextEncoder().encode(message);
      const { signature } = await provider.signMessage(encoded, "utf8");

      const sigBase64 = bytesToBase64(signature);
      const verifyRes = await fetch("/api/auth/siws", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          walletAddress: address,
          message,
          signature: sigBase64,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        throw new Error(verifyData.error ?? "Sign-in failed.");
      }

      onClose();
      const target = verifyData.user?.username ? "/" : "/profile";
      router.push(target);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed.");
    } finally {
      setBusy(null);
    }
  }

  async function signInWithPrivy() {
    setBusy("privy");
    setError(null);
    try {
      if (authenticated) {
        // Already signed in to Privy — just finish the server handshake.
        await completePrivySignIn();
        return;
      }
      // Opens the Privy modal; the rest of the flow runs in onComplete.
      privyLogin();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed.");
      setBusy(null);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vanto-login-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 -z-10 bg-black/70 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-border bg-[#0b0b0b] p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
        <button
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-foreground/70 hover:bg-white/5"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
        <h2
          id="vanto-login-title"
          className="text-[20px] font-semibold tracking-tight"
        >
          Sign in to Vanto
        </h2>
        <p className="mt-1 text-[13px] text-muted">
          Connect your wallet to claim a username and receive payments.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            ref={initialFocusRef}
            onClick={signInWithPhantom}
            disabled={busy !== null}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 px-3.5 py-3 text-[14px] font-semibold text-foreground/90 transition hover:border-border-strong disabled:opacity-60"
          >
            <PhantomMark className="h-4 w-4" />
            {busy === "phantom" ? "Sign the message…" : "Sign in with Phantom"}
          </button>

          {PRIVY_ENABLED ? (
            <button
              onClick={signInWithPrivy}
              disabled={busy !== null || !ready}
              className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 px-3.5 py-3 text-[14px] font-semibold text-foreground/90 transition hover:border-border-strong disabled:opacity-60"
            >
              <PrivyMark className="h-4 w-4" />
              {busy === "privy" ? "Connecting…" : "Sign in with Privy"}
            </button>
          ) : (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-2/60 px-3.5 py-3 text-[13px] text-muted">
              <PrivyMark className="h-4 w-4 opacity-60" />
              Privy not configured
            </div>
          )}
        </div>

        {error ? (
          <p className="mt-3 text-center text-[12.5px] text-[#ff8a8a]">
            {error}
          </p>
        ) : null}

        <p className="mt-4 text-center text-[12px] text-muted-2">
          Signing is free — Vanto never moves funds without your approval.
        </p>
      </div>
    </div>
  );
}

function usePrivyOptional() {
  // Provider is conditionally mounted; usePrivy() throws if not inside one.
  // When Privy is disabled we still want to render this menu without crashing.
  if (!PRIVY_ENABLED) {
    return {
      authenticated: false,
      ready: true,
      login: async () => {
        /* no-op */
      },
      getAccessToken: async () => null,
    } as const;
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return usePrivy();
}

function useSolanaWalletsOptional(): { wallets: { address: string }[] } {
  if (!PRIVY_ENABLED) return { wallets: [] };
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { wallets } = useSolanaWallets();
  return { wallets: wallets as { address: string }[] };
}

function useCreateSolanaWalletOptional():
  | (() => Promise<unknown>)
  | null {
  if (!PRIVY_ENABLED) return null;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { createWallet } = useCreateSolanaWallet();
  return createWallet;
}

type LoginCallbacks = {
  onComplete: () => void;
  onError: (err: unknown) => void;
};

function useLoginOptional(callbacks: LoginCallbacks): {
  login: () => void;
} {
  if (!PRIVY_ENABLED) {
    return {
      login: () => {
        callbacks.onError(new Error("Privy is not configured."));
      },
    };
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { login } = useLogin(callbacks);
  return { login: () => login() };
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.byteLength; i++)
    bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function PhantomMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 128 128"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M64 8a56 56 0 0 0-56 56v8h28v-8a28 28 0 0 1 56 0v36a4 4 0 0 0 4 4h28V64A56 56 0 0 0 64 8Z"
        fill="#ab9ff2"
      />
      <circle cx="48" cy="84" r="10" fill="#0e0e0e" />
      <circle cx="96" cy="84" r="10" fill="#0e0e0e" />
    </svg>
  );
}

function PrivyMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="2" y="2" width="28" height="28" rx="8" fill="#bfff00" />
      <path
        d="M11 9h6.5a4 4 0 0 1 0 8H14v6h-3V9Zm3 5.5h3.5a1.5 1.5 0 0 0 0-3H14v3Z"
        fill="#0a0a0a"
      />
    </svg>
  );
}

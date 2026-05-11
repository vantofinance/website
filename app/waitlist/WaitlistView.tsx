"use client";

import { usePrivy } from "@privy-io/react-auth";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnnouncementBanner } from "../components/AnnouncementBanner";
import {
  CheckCircleIcon,
  CheckIcon,
  CloseIcon,
  VantoMark,
} from "../components/icons";
import { connectPhantom, disconnectPhantom } from "@/lib/wallet/phantom";

type WalletProvider = "phantom" | "privy";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; email: string }
  | { kind: "error"; message: string };

const PRIVY_ENABLED = Boolean(process.env.NEXT_PUBLIC_PRIVY_APP_ID);

export function WaitlistView() {
  const [email, setEmail] = useState("");
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletProvider, setWalletProvider] =
    useState<WalletProvider | null>(null);
  const [phantomBusy, setPhantomBusy] = useState(false);
  const [phantomError, setPhantomError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  return (
    <main className="flex min-h-screen flex-col">
      <AnnouncementBanner />
      <header className="w-full">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <VantoMark className="h-7 w-7" />
            <span className="text-[22px] font-semibold tracking-tight brand-text">
              vanto
            </span>
            <span className="ml-1 rounded-md border border-[#2a3a10] bg-[#0e160a] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#bfff00]">
              DEVNET
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-full px-3 py-1.5 text-[13.5px] text-foreground/85 hover:bg-white/5"
          >
            Back to app
          </Link>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-[560px] flex-1 flex-col px-4 pb-24 pt-12">
        {status.kind === "success" ? (
          <SuccessCard email={status.email} />
        ) : (
          <FormCard
            email={email}
            onEmail={setEmail}
            walletAddress={walletAddress}
            walletProvider={walletProvider}
            phantomBusy={phantomBusy}
            phantomError={phantomError}
            status={status}
            privyEnabled={PRIVY_ENABLED}
            onConnectPhantom={async () => {
              setPhantomError(null);
              setPhantomBusy(true);
              try {
                const { address } = await connectPhantom();
                setWalletAddress(address);
                setWalletProvider("phantom");
              } catch (e) {
                setPhantomError(
                  e instanceof Error ? e.message : "Could not connect Phantom",
                );
              } finally {
                setPhantomBusy(false);
              }
            }}
            onDisconnectWallet={async () => {
              if (walletProvider === "phantom") {
                await disconnectPhantom().catch(() => undefined);
              }
              setWalletAddress(null);
              setWalletProvider(null);
              setPhantomError(null);
            }}
            onPrivyWallet={(addr) => {
              setWalletAddress(addr);
              setWalletProvider("privy");
            }}
            onPrivyEmail={(e) => {
              if (!email) setEmail(e);
            }}
            onSubmit={async (privyUserId) => {
              if (!email) {
                setStatus({ kind: "error", message: "Enter your email." });
                return;
              }
              setStatus({ kind: "submitting" });
              try {
                const res = await fetch("/api/waitlist", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({
                    email,
                    walletAddress: walletAddress ?? undefined,
                    walletProvider: walletProvider ?? undefined,
                    privyUserId: privyUserId ?? undefined,
                    referrer:
                      typeof document !== "undefined"
                        ? document.referrer || undefined
                        : undefined,
                  }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                  const msg =
                    (data && (data.error as string)) ||
                    "Something went wrong. Try again.";
                  setStatus({ kind: "error", message: msg });
                  return;
                }
                setStatus({ kind: "success", email });
              } catch {
                setStatus({
                  kind: "error",
                  message: "Network error. Try again.",
                });
              }
            }}
          />
        )}
      </section>
    </main>
  );
}

function FormCard(props: {
  email: string;
  onEmail: (v: string) => void;
  walletAddress: string | null;
  walletProvider: WalletProvider | null;
  phantomBusy: boolean;
  phantomError: string | null;
  status: Status;
  privyEnabled: boolean;
  onConnectPhantom: () => Promise<void>;
  onDisconnectWallet: () => Promise<void>;
  onPrivyWallet: (addr: string) => void;
  onPrivyEmail: (email: string) => void;
  onSubmit: (privyUserId?: string) => Promise<void>;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface/80 p-6 sm:p-8">
      <div className="flex items-center gap-2 text-[12px] uppercase tracking-[0.18em] text-[#bfff00]">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#bfff00]" />
        Early access
      </div>
      <h1 className="mt-3 text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">
        Get paid in stablecoins, <br className="hidden sm:inline" />
        without the chain confusion.
      </h1>
      <p className="mt-3 text-[14px] leading-relaxed text-muted">
        Vanto launches with USDC and USDT on Solana. Join the waitlist for
        early access — and optionally connect a wallet so we can preload your
        account.
      </p>

      <form
        className="mt-6 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (props.status.kind === "submitting") return;
          void props.onSubmit();
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-[12.5px] text-muted">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@domain.com"
            value={props.email}
            onChange={(e) => props.onEmail(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-3 text-[14px] outline-none placeholder:text-muted focus:border-border-strong"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <PhantomButton
            connected={
              !!props.walletAddress && props.walletProvider === "phantom"
            }
            busy={props.phantomBusy}
            address={
              props.walletProvider === "phantom"
                ? props.walletAddress
                : null
            }
            onConnect={props.onConnectPhantom}
            onDisconnect={props.onDisconnectWallet}
          />
          {props.privyEnabled ? (
            <PrivyButton
              connected={
                !!props.walletAddress && props.walletProvider === "privy"
              }
              address={
                props.walletProvider === "privy" ? props.walletAddress : null
              }
              onWallet={props.onPrivyWallet}
              onEmail={props.onPrivyEmail}
              onDisconnect={props.onDisconnectWallet}
            />
          ) : (
            <DisabledPrivyButton />
          )}
        </div>

        {props.phantomError ? (
          <p className="text-[12.5px] text-[#ff8a8a]">{props.phantomError}</p>
        ) : null}
        {props.status.kind === "error" ? (
          <p className="text-[12.5px] text-[#ff8a8a]">
            {props.status.message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={props.status.kind === "submitting"}
          className="brand-gradient mt-1 w-full rounded-xl px-4 py-3 text-[14px] font-semibold text-black ring-1 ring-white/10 transition hover:brightness-105 disabled:opacity-70"
        >
          {props.status.kind === "submitting"
            ? "Saving your spot…"
            : "Join the waitlist"}
        </button>

        <p className="text-center text-[12px] text-muted-2">
          We&apos;ll email you when Vanto opens up. No spam.
        </p>
      </form>
    </div>
  );
}

function PhantomButton({
  connected,
  busy,
  address,
  onConnect,
  onDisconnect,
}: {
  connected: boolean;
  busy: boolean;
  address: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  if (connected && address) {
    return (
      <WalletPill
        label="Phantom"
        address={address}
        onDisconnect={onDisconnect}
      />
    );
  }
  return (
    <button
      type="button"
      onClick={onConnect}
      disabled={busy}
      className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 px-3.5 py-3 text-[13.5px] font-medium text-foreground/90 transition hover:border-border-strong disabled:opacity-60"
    >
      <PhantomMark className="h-4 w-4" />
      {busy ? "Connecting…" : "Connect Phantom"}
    </button>
  );
}

function PrivyButton({
  connected,
  address,
  onWallet,
  onEmail,
  onDisconnect,
}: {
  connected: boolean;
  address: string | null;
  onWallet: (addr: string) => void;
  onEmail: (email: string) => void;
  onDisconnect: () => void;
}) {
  const { authenticated, ready, user, login, logout } = usePrivy();

  const primaryWallet = useMemo(() => {
    const wallets = user?.linkedAccounts ?? [];
    const w = wallets.find(
      (a) => a.type === "wallet" && (a as { chainType?: string }).chainType === "solana",
    );
    return (w as { address?: string } | undefined)?.address ?? null;
  }, [user]);

  const primaryEmail = useMemo(() => {
    const e = user?.email?.address ?? null;
    if (e) return e;
    const fromLinked = (user?.linkedAccounts ?? []).find(
      (a) => a.type === "email",
    ) as { address?: string } | undefined;
    return fromLinked?.address ?? null;
  }, [user]);

  useEffect(() => {
    if (authenticated && primaryWallet && !connected) {
      onWallet(primaryWallet);
    }
  }, [authenticated, primaryWallet, connected, onWallet]);

  useEffect(() => {
    if (authenticated && primaryEmail) {
      onEmail(primaryEmail);
    }
  }, [authenticated, primaryEmail, onEmail]);

  if (authenticated && connected && address) {
    return (
      <WalletPill
        label="Privy"
        address={address}
        onDisconnect={async () => {
          await logout().catch(() => undefined);
          onDisconnect();
        }}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => login()}
      disabled={!ready}
      className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 px-3.5 py-3 text-[13.5px] font-medium text-foreground/90 transition hover:border-border-strong disabled:opacity-60"
    >
      <PrivyMark className="h-4 w-4" />
      {authenticated ? "Manage Privy" : "Sign in with Privy"}
    </button>
  );
}

function DisabledPrivyButton() {
  return (
    <div
      className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-2/60 px-3.5 py-3 text-[13px] text-muted"
      title="Set NEXT_PUBLIC_PRIVY_APP_ID to enable Privy"
    >
      <PrivyMark className="h-4 w-4 opacity-60" />
      Privy not configured
    </div>
  );
}

function WalletPill({
  label,
  address,
  onDisconnect,
}: {
  label: string;
  address: string;
  onDisconnect: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#2a3a10] bg-[#0e160a] px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="grid h-5 w-5 place-items-center rounded-full bg-[#bfff00] text-black">
          <CheckIcon className="h-3 w-3" />
        </span>
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-[0.14em] text-[#bfff00]">
            {label}
          </div>
          <div className="truncate font-mono text-[12.5px] text-foreground/90">
            {shorten(address)}
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-label="Disconnect wallet"
        onClick={onDisconnect}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-foreground/70 hover:bg-white/5 hover:text-foreground"
      >
        <CloseIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function SuccessCard({ email }: { email: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface/80 p-8 text-center">
      <CheckCircleIcon className="mx-auto h-14 w-14" />
      <h1 className="mt-4 text-[24px] font-semibold tracking-tight">
        You&apos;re on the list.
      </h1>
      <p className="mt-2 text-[14px] text-muted">
        We&apos;ll email{" "}
        <span className="text-foreground/90">{email}</span> when Vanto opens
        up.
      </p>
      <Link
        href="/"
        className="brand-gradient mt-6 inline-flex w-full justify-center rounded-xl px-4 py-3 text-[14px] font-semibold text-black ring-1 ring-white/10 hover:brightness-105"
      >
        Back to the app
      </Link>
    </div>
  );
}

function shorten(addr: string) {
  if (addr.length <= 12) return addr;
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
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

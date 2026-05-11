"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AnnouncementBanner } from "../components/AnnouncementBanner";
import {
  CheckIcon,
  CopyIcon,
  VantoMark,
} from "../components/icons";

type Props = {
  user: {
    id: string;
    walletAddress: string;
    walletProvider: string;
    username: string | null;
    email: string | null;
    createdAt: string;
  };
};

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export function ProfileView({ user: initial }: Props) {
  const router = useRouter();
  const [user, setUser] = useState(initial);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState(initial.email ?? "");
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [savedHint, setSavedHint] = useState<string | null>(null);
  const [usernameBusy, setUsernameBusy] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [, startTransition] = useTransition();

  const usernameLocked = !!user.username;
  const usernameValid = USERNAME_RE.test(username);

  async function claimUsername() {
    setUsernameError(null);
    setSavedHint(null);
    if (!usernameValid) {
      setUsernameError("3–20 chars: a–z, 0–9, underscore.");
      return;
    }
    setUsernameBusy(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setUsernameError(
          (data && (data.error as string)) || "Could not save username.",
        );
        return;
      }
      setUser((u) => ({ ...u, username: data.user.username }));
      setSavedHint("Username locked in.");
      startTransition(() => router.refresh());
    } finally {
      setUsernameBusy(false);
    }
  }

  async function saveEmail() {
    setEmailError(null);
    setSavedHint(null);
    if (!email) {
      setEmailError("Enter an email.");
      return;
    }
    setEmailBusy(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEmailError(
          (data && (data.error as string)) || "Could not save email.",
        );
        return;
      }
      setUser((u) => ({ ...u, email: data.user.email }));
      setSavedHint("Email saved.");
      startTransition(() => router.refresh());
    } finally {
      setEmailBusy(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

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
          <button
            onClick={signOut}
            className="rounded-full px-3 py-1.5 text-[13.5px] text-foreground/85 hover:bg-white/5"
          >
            Sign out
          </button>
        </div>
      </header>

      <section className="mx-auto w-full max-w-[640px] flex-1 px-4 pb-24 pt-10">
        <div className="mb-6">
          <h1 className="text-[28px] font-semibold tracking-tight">Profile</h1>
          <p className="mt-1 text-[13.5px] text-muted">
            Signed in via{" "}
            <span className="text-foreground/90">{user.walletProvider}</span>.
          </p>
        </div>

        <div className="space-y-5">
          <Card title="Wallet">
            <div className="flex items-center justify-between gap-2">
              <code className="block flex-1 truncate font-mono text-[12.5px] text-foreground/90">
                {user.walletAddress}
              </code>
              <CopyButton text={user.walletAddress} />
            </div>
            <p className="mt-2 text-[12.5px] text-muted">
              Your wallet is your account. Vanto never holds your keys.
            </p>
          </Card>

          <Card title="Username">
            {usernameLocked ? (
              <>
                <div className="flex items-center gap-2 rounded-xl border border-[#2a3a10] bg-[#0e160a] px-3 py-2.5">
                  <span className="text-muted">@</span>
                  <span className="flex-1 truncate text-[14px]">
                    {user.username}
                  </span>
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-[#bfff00] text-black">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                </div>
                <p className="mt-2 text-[12.5px] text-muted">
                  Your username is locked and can&apos;t be changed. It powers
                  your payment link:{" "}
                  <code className="font-mono text-foreground/90">
                    pay.vanto.finance/link/@{user.username}
                  </code>
                </p>
              </>
            ) : (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] text-muted">
                    Claim your handle (one-time)
                  </span>
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2.5 focus-within:border-border-strong">
                    <span className="text-muted">@</span>
                    <input
                      value={username}
                      onChange={(e) =>
                        setUsername(
                          e.target.value.toLowerCase().replace(/\s+/g, ""),
                        )
                      }
                      placeholder="yourhandle"
                      className="w-full bg-transparent text-[14px] outline-none placeholder:text-muted"
                      maxLength={20}
                    />
                  </div>
                </label>
                {usernameError ? (
                  <p className="mt-2 text-[12.5px] text-[#ff8a8a]">
                    {usernameError}
                  </p>
                ) : (
                  <p className="mt-2 text-[12.5px] text-muted">
                    3–20 chars: lowercase letters, digits, underscore. You
                    can&apos;t change this later.
                  </p>
                )}
                <button
                  onClick={claimUsername}
                  disabled={!usernameValid || usernameBusy}
                  className="brand-gradient mt-3 w-full rounded-xl px-4 py-2.5 text-[13.5px] font-semibold text-black ring-1 ring-white/10 transition hover:brightness-105 disabled:opacity-60"
                >
                  {usernameBusy ? "Saving…" : "Claim username"}
                </button>
              </>
            )}
          </Card>

          <Card title="Email">
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] text-muted">
                Used for receipts and important notices
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-3 text-[14px] outline-none placeholder:text-muted focus:border-border-strong"
              />
            </label>
            {emailError ? (
              <p className="mt-2 text-[12.5px] text-[#ff8a8a]">{emailError}</p>
            ) : null}
            <button
              onClick={saveEmail}
              disabled={emailBusy || email === (user.email ?? "")}
              className="mt-3 w-full rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-[13.5px] font-semibold text-foreground/90 transition hover:border-border-strong disabled:opacity-60"
            >
              {emailBusy ? "Saving…" : "Save email"}
            </button>
          </Card>

          {savedHint ? (
            <p
              role="status"
              className="text-center text-[12.5px] text-[#bfff00]"
            >
              {savedHint}
            </p>
          ) : null}
        </div>
      </section>
    </main>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface/80 p-5">
      <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">
        {title}
      </h2>
      {children}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* no-op */
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[#181818] px-2.5 py-1.5 text-[12px] font-medium text-foreground/85 hover:border-border-strong"
    >
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5 text-[#bfff00]" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5" />
      )}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

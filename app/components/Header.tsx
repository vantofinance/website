"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon, CloseIcon, VantoMark } from "./icons";

type SessionUser = {
  id: string;
  walletAddress: string;
  username: string | null;
};

export type HeaderProps = {
  user: SessionUser | null;
  balanceUsd: number;
  onSignIn: () => void;
};

export function Header({ user, balanceUsd, onSignIn }: HeaderProps) {
  return (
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

        <nav className="flex items-center gap-1.5">
          <Link
            href="/waitlist"
            className="inline-flex items-center rounded-full px-3 py-1.5 text-[13.5px] text-foreground/85 hover:bg-white/5"
          >
            Waitlist
          </Link>

          {user ? (
            <>
              <div className="ml-1 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[13.5px]">
                <span className="text-muted">Balance</span>
                <span className="font-semibold tracking-tight">
                  ${balanceUsd.toFixed(2)}
                </span>
              </div>
              <UserMenu user={user} />
            </>
          ) : (
            <button
              onClick={onSignIn}
              className="brand-gradient ml-1 inline-flex items-center rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold text-black ring-1 ring-white/10 hover:brightness-105"
            >
              Sign in
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

function UserMenu({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const label = user.username
    ? `@${user.username}`
    : shortenAddress(user.walletAddress);

  return (
    <div ref={ref} className="relative ml-1">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] hover:bg-white/5"
      >
        <span className="font-medium">{label}</span>
        <ChevronDownIcon className="h-[14px] w-[14px] text-muted" />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+6px)] z-30 w-56 overflow-hidden rounded-xl border border-border bg-[#0b0b0b] p-1 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.7)]"
        >
          <div className="px-3 py-2 text-[12px] text-muted">
            <div className="truncate font-mono text-[11.5px] text-foreground/85">
              {user.walletAddress}
            </div>
            {user.username ? null : (
              <div className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#bfff00]">
                Username not set
              </div>
            )}
          </div>
          <hr className="my-1 border-border" />
          <MenuLink href="/profile" onClick={() => setOpen(false)}>
            Profile
          </MenuLink>
          <button
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              setOpen(false);
              router.push("/");
              router.refresh();
            }}
            role="menuitem"
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-[13px] text-foreground/90 hover:bg-white/5"
          >
            <CloseIcon className="h-3.5 w-3.5 text-muted" />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

function MenuLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="block rounded-md px-3 py-2 text-[13px] text-foreground/90 hover:bg-white/5"
    >
      {children}
    </Link>
  );
}

function shortenAddress(addr: string): string {
  if (addr.length <= 10) return addr;
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}
